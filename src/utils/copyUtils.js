export class CopyUtils {
    /**
     * 复制文本到剪贴板
     * @param {string} text 要复制的文本
     * @returns {Promise<boolean>} 成功返回 true，失败返回 false
     */
    static copyText(text) {
        return new Promise((resolve, reject) => {
            if (!text) {
                resolve(false);
                return;
            }

            // 现代浏览器：使用 navigator.clipboard
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text)
                    .then(() => resolve(true))
                    .catch(() => {
                        // 如果 Clipboard API 失败，则尝试 fallback
                        resolve(CopyUtils.fallbackCopy(text));
                    });
            } else {
                // 旧浏览器 fallback
                resolve(CopyUtils.fallbackCopy(text));
            }
        });
    }

    /**
     * 备用复制方案，使用隐藏 input + execCommand
     * @param {string} text
     * @returns {boolean}
     */
    static fallbackCopy(text) {
        try {
            const input = document.createElement('textarea');
            input.value = text;
            input.setAttribute('readonly', '');
            input.style.position = 'absolute';
            input.style.left = '-9999px';
            document.body.appendChild(input);
            input.select();
            const result = document.execCommand('copy');
            document.body.removeChild(input);
            return result;
        } catch (err) {
            console.error('复制失败:', err);
            return false;
        }
    }
}
