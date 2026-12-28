// 扩展名用于展示。文件选择、上传校验及解析由接入方处理。
const formats = {
  'file-pdf': ['pdf', 'application/pdf'],
  'file-doc': ['doc docx docm dot dotx odt rtf pages wps', 'application/msword application/vnd.openxmlformats-officedocument.wordprocessingml.document application/vnd.oasis.opendocument.text application/rtf'],
  'file-xls': ['xls xlsx xlsm xlsb ods numbers et', 'application/vnd.ms-excel application/vnd.openxmlformats-officedocument.spreadsheetml.sheet application/vnd.oasis.opendocument.spreadsheet'],
  'file-ppt': ['ppt pptx pptm pps ppsx odp key dps', 'application/vnd.ms-powerpoint application/vnd.openxmlformats-officedocument.presentationml.presentation application/vnd.oasis.opendocument.presentation'],
  'file-txt': ['txt text log', 'text/plain'],
  'file-md': ['md mdx markdown', 'text/markdown text/x-markdown'],
  'file-csv': ['csv tsv', 'text/csv text/tab-separated-values'],
  'file-json': ['json jsonl jsonc geojson', 'application/json application/ld+json application/x-ndjson'],
  'file-code': ['js jsx ts tsx mjs cjs vue svelte html htm css scss less xml yaml yml toml py rb java kt go php c cc cpp h rs swift sql sh', 'text/javascript application/javascript text/html text/css application/xml text/xml'],
  'file-zip': ['zip rar 7z tar gz tgz bz2 xz zst', 'application/zip application/x-zip-compressed application/x-tar application/gzip application/x-7z-compressed application/vnd.rar'],
  'file-img': ['png jpg jpeg gif svg webp heic heif avif bmp tiff tif ico raw', 'image'],
  'file-audio': ['mp3 m4a wav flac ogg opus aac aiff wma', 'audio'],
  'file-video': ['mp4 mov m4v webm mkv avi flv wmv mpeg mpg', 'video'],
  'file-art': ['fig sketch psd ai eps xd indd afdesign', 'application/postscript image/vnd.adobe.photoshop'],
  'file-other': ['', ''],
} as const;

export type FileIconName = keyof typeof formats;
export const fileIconNames: readonly FileIconName[] = /* @__PURE__ */ Object.keys(formats) as FileIconName[];

function indexFormats() {
  const extensions = new Map<string, FileIconName>();
  const types = new Map<string, FileIconName>();
  for (const name of fileIconNames) {
    const [suffixes, mimeTypes] = formats[name];
    for (const suffix of suffixes.split(' ')) if (suffix) extensions.set(suffix, name);
    for (const type of mimeTypes.split(' ')) if (type) types.set(type, name);
  }
  return { extensions, types };
}
const formatIndex = /* @__PURE__ */ indexFormats();

/** 优先使用最后一个扩展名，无法识别时根据 MIME 类型或通用文件图标回退。 */
export function getFileIconName(fileName: string, mimeType?: string): FileIconName {
  const base = fileName.trim().split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  const format = dot > 0 ? formatIndex.extensions.get(base.slice(dot + 1).toLowerCase()) : undefined;
  if (format) return format;
  const type = mimeType?.split(';', 1)[0].trim().toLowerCase() ?? '';
  return formatIndex.types.get(type) ?? formatIndex.types.get(type.split('/', 1)[0]) ?? 'file-other';
}

export function formatSize(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unit = 0;
  while (bytes >= 1024 && unit < units.length - 1) {
    bytes /= 1024;
    unit++;
  }
  return `${Number(bytes.toFixed(1))} ${units[unit]}`;
}
