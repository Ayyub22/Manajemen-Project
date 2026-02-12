<?php
try {
    $host = '127.0.0.1';
    $username = 'root';
    $password = '';
    $database = 'manpro';
    
    // Connect without selecting a database
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create database if it doesn't exist
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$database` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    
    echo "✓ Database '$database' berhasil dibuat atau sudah ada.\n";
    
    // Test connection to the database
    $pdo = new PDO("mysql:host=$host;dbname=$database", $username, $password);
    echo "✓ Koneksi ke database '$database' berhasil.\n";
    
} catch (PDOException $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
    exit(1);
}
