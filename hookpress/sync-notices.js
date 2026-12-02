(function (wp) {
    wp.domReady(function () {
        var saving = false;
        var requestId = 0;
        var currentPostId = null;
        var noticeId = 'hookpress-content-hub-sync';

        function refresh() {
            var postId = wp.data.select('core/editor').getCurrentPostId();
            if (!postId) {
                return;
            }
            currentPostId = postId;
            var currentRequest = ++requestId;
            wp.apiFetch({ path: '/hookpress/v1/sync-status/' + postId }).catch(function () {
                return { error: 'Unable to check Content Hub synchronisation status. Reload the editor or check Content Hub logs.' };
            }).then(function (result) {
                if (currentRequest !== requestId) {
                    return;
                }
                var notices = wp.data.dispatch('core/notices');
                notices.removeNotice(noticeId);
                if (result.error) {
                    notices.createErrorNotice(result.error, { id: noticeId, isDismissible: false });
                }
            });
        }

        refresh();
        wp.data.subscribe(function () {
            var editor = wp.data.select('core/editor');
            var editPost = wp.data.select('core/edit-post');
            var savingMetaBoxes = editPost && typeof editPost.isSavingMetaBoxes === 'function'
                && editPost.isSavingMetaBoxes();
            var currentlySaving = editor.isSavingPost() || savingMetaBoxes;
            var finishedSaving = saving && !currentlySaving;
            saving = currentlySaving;
            if (editor.getCurrentPostId() !== currentPostId || finishedSaving) {
                refresh();
            }
        });
    });
}(window.wp));
