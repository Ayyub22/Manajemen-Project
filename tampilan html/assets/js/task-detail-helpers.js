// Delete comment function (global so it can be called from onclick)
async function deleteComment(commentId) {
    const confirmed = await Swal.fire({
        title: 'Delete Comment?',
        text: 'Are you sure you want to delete this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!'
    });

    if (!confirmed.isConfirmed) return;

    try {
        const response = await apiDeleteComment(commentId);

        if (response.success) {
            // Reload comments
            const taskId = getTaskIdFromURL();
            await loadComments(taskId);

            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Comment has been deleted.',
                timer: 1500,
                showConfirmButton: false
            });
        }
    } catch (error) {
        console.error('Delete comment error:', error);
        Swal.fire('Error', `Failed to delete comment: ${error.message}`, 'error');
    }
}

// Load attachments for task
async function loadTaskAttachments(taskId) {
    const uploadedFilesGrid = document.getElementById('uploadedFilesGrid');
    if (!uploadedFilesGrid) return;

    try {
        const response = await apiGetTaskAttachments(taskId);

        if (response.success && response.data && response.data.length > 0) {
            // Clear existing files (except sample)
            uploadedFilesGrid.innerHTML = '';

            // Add each attachment
            response.data.forEach(attachment => {
                const fileCard = createUploadedFileCard(attachment);
                uploadedFilesGrid.appendChild(fileCard);
            });
        }
    } catch (error) {
        console.error('Load attachments error:', error);
    }
}
