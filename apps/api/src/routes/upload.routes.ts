import { Router } from 'express';
import { imageUpload } from '../middlewares/upload';
import { uploadImage } from '../controllers/uploadController';

export const uploadRoutes = Router();

uploadRoutes.post('/', imageUpload.single('file'), uploadImage);
