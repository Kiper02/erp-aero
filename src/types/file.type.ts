export interface ICreateFileInput {
  originalName: string;
  buffer: Buffer;
  mimetype: string;
  size: number;
}

export interface IUpdateFileInput extends ICreateFileInput {
  fileId: string;
}
