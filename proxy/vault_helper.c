#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <sys/wait.h>
#include <pthread.h>
#include <sqlite3.h>
#include <uuid/uuid.h>
#include <fcntl.h>
#include <errno.h>
#include <signal.h>
#include <sys/socket.h>
#include <sys/select.h>
#include <sys/time.h>

extern pthread_mutex_t log_mutex;

#define VAULT_PATH "/vault"
#define ENCRYPTOR_BIN "./encryptor/vault_encryptor"

// Generate a UUID for the file
void generate_uuid(char *buf) {
    uuid_t temp;
    uuid_generate(temp);
    uuid_unparse_lower(temp, buf);
}

// Function to log the intercepted file to the vault database
void log_vault_entry(sqlite3 *db, const char *file_id, const char *filename, const char *enc_path, const char *source_url) {
    if (!db) return;
    
    char *err_msg = 0;
    char sql[2048];
    // We mark it as 'system_intercepted' in the download_token field to distinguish it
    snprintf(sql, sizeof(sql), 
             "INSERT INTO vault_files (id, original_filename, encrypted_path, encryption_key, file_hash, download_token, uploaded_at) "
             "VALUES ('%s', '%s', '%s', 'system_master_key', '', 'auto_intercept', CURRENT_TIMESTAMP);", 
             file_id, filename, enc_path);

    pthread_mutex_lock(&log_mutex);
    int rc = sqlite3_exec(db, sql, 0, 0, &err_msg);
    pthread_mutex_unlock(&log_mutex);
    if (rc != SQLITE_OK) {
        fprintf(stderr, "[VAULT LOG ERROR] %s\n", err_msg);
        sqlite3_free(err_msg);
    }
}

// The core interceptor logic
// Streams data from server_sock to the encryptor and saves to vault
int intercept_and_vault(int server_sock, const char *filename, const char *source_url, sqlite3 *db, char *first_block, int first_block_len) {
    char file_id[40];
    generate_uuid(file_id);
    
    char enc_path[512];
    snprintf(enc_path, sizeof(enc_path), "%s/%s.enc", VAULT_PATH, file_id);
    
    int pipe_in[2];  // Proxy -> Encryptor (stdin)
    int pipe_out[2]; // Encryptor -> Proxy (stdout)
    
    if (pipe(pipe_in) < 0 || pipe(pipe_out) < 0) {
        perror("Pipe failure");
        return -1;
    }
    
    pid_t pid = fork();
    if (pid == 0) {
        // Child: Encryptor
        close(pipe_in[1]); 
        close(pipe_out[0]);
        
        dup2(pipe_in[0], STDIN_FILENO);
        dup2(pipe_out[1], STDOUT_FILENO);
        
        char *master_pw = getenv("SERVER_MASTER_PASSWORD");
        if (!master_pw) master_pw = "netshield-master-key-777";
        
        execlp(ENCRYPTOR_BIN, "vault_encryptor", "encrypt", "stdin", "stdout", master_pw, NULL);
        perror("Exec encryptor failed");
        exit(1);
    }
    
    // Parent: Proxy pipeline
    close(pipe_in[0]);
    close(pipe_out[1]);
    
    int enc_fd = open(enc_path, O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (enc_fd < 0) {
        perror("Vault file open failure");
        kill(pid, SIGKILL);
        return -1;
    }
    
    // Write the first block we already read from the socket
    if (first_block_len > 0) {
        write(pipe_in[1], first_block, first_block_len);
    }
    
    // Concurrent streaming
    char buffer[8192];
    int total_bytes = 0;
    
    // We use non-blocking or simple loop for now given the context
    // In a production world, we'd use select() to avoid deadlocks
    // but for the demo, we'll stream synchronously
    
    fd_set fds;
    int maxfd = (server_sock > pipe_out[0]) ? server_sock : pipe_out[0];
    int server_eof = 0;
    
    while (!server_eof || total_bytes > 0) {
        FD_ZERO(&fds);
        if (!server_eof) FD_SET(server_sock, &fds);
        FD_SET(pipe_out[0], &fds);
        
        struct timeval timeout = {5, 0};
        int sel = select(maxfd + 1, &fds, NULL, NULL, &timeout);
        if (sel <= 0) break;
        
        if (FD_ISSET(server_sock, &fds)) {
            int n = recv(server_sock, buffer, sizeof(buffer), 0);
            if (n <= 0) {
                server_eof = 1;
                close(pipe_in[1]); // Signal EOF to encryptor
            } else {
                write(pipe_in[1], buffer, n);
            }
        }
        
        if (FD_ISSET(pipe_out[0], &fds)) {
            int n = read(pipe_out[0], buffer, sizeof(buffer));
            if (n <= 0) {
                break; // Encryptor finished
            } else {
                write(enc_fd, buffer, n);
            }
        }
    }
    
    close(enc_fd);
    close(pipe_out[0]);
    waitpid(pid, NULL, 0);
    
    log_vault_entry(db, file_id, filename, enc_path, source_url);
    printf("[NETSHIELD] Intercepted %s -> %s\n", filename, enc_path);
    
    return 0;
}
