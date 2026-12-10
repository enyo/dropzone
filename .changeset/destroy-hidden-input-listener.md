---
"dropzone": patch
---

Stop a destroyed Dropzone from reacting to its file picker. `destroy()` detached the hidden file input but left its `change` listener in place, so a file picked after the dropzone was destroyed (the picker was still open during a navigation or re-render) threw `Cannot destructure property 'files' of 'this.hiddenFileInput' as it is null`.
