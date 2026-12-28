import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError } from "../../middleware/errorHandler";
import {
  createCourierService,
  createWebsiteFaq,
  createWebsitePost,
  deleteCourierService,
  deleteWebsiteFaq,
  deleteWebsitePost,
  getAdminCmsBundle,
  getPublicCmsBundle,
  getPublishedPostBySlug,
  getPublishedPosts,
  MAX_SERVICE_IMAGE_BYTES,
  readCourierServiceImageFile,
  readWebsitePostCoverImageFile,
  readWhyChooseItemImageFile,
  updateCourierService,
  updateWebsiteContent,
  updateWebsiteFaq,
  updateWebsitePost,
  uploadCourierServiceImage,
  uploadWebsitePostCoverImage,
  uploadWhyChooseItemImage,
} from "./cms.service";
import {
  createCourierServiceSchema,
  createWebsiteFaqSchema,
  createWebsitePostSchema,
  updateCourierServiceSchema,
  updateWebsiteContentSchema,
  updateWebsiteFaqSchema,
  updateWebsitePostSchema,
} from "./cms.validation";

const serviceImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SERVICE_IMAGE_BYTES, files: 1 },
}).single("image");

export const handleServiceImageUploadMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  serviceImageUpload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(
          new AppError(
            "Service image exceeds the 3 MB maximum limit.",
            400,
            "FILE_TOO_LARGE"
          )
        );
        return;
      }
      next(new AppError(err.message, 400, "UPLOAD_ERROR"));
      return;
    }
    if (err) {
      next(err);
      return;
    }
    next();
  });
};

export const handleUploadCourierServiceImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }
    const service = await uploadCourierServiceImage(id, req.file);
    res.status(200).json({
      success: true,
      data: {
        service,
        message: "Service card image uploaded and published.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicServiceImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }
    const file = await readCourierServiceImageFile(id);
    if (!file) {
      throw new AppError("Service image not found.", 404, "IMAGE_NOT_FOUND");
    }
    res.setHeader("Content-Type", file.mime);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).send(file.buffer);
  } catch (error) {
    next(error);
  }
};

export const handleUploadWhyChooseImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idx = Number(singleParam(req.params.index));
    if (!Number.isInteger(idx) || idx < 0) {
      throw new AppError("Valid feature card index is required.", 400, "INVALID_INDEX");
    }
    const result = await uploadWhyChooseItemImage(idx, req.file);
    res.status(200).json({
      success: true,
      data: {
        ...result,
        message: "Feature card image uploaded and published.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicWhyChooseImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idx = Number(singleParam(req.params.index));
    if (!Number.isInteger(idx) || idx < 0) {
      throw new AppError("Valid feature card index is required.", 400, "INVALID_INDEX");
    }
    const file = await readWhyChooseItemImageFile(idx);
    if (!file) {
      throw new AppError("Feature image not found.", 404, "IMAGE_NOT_FOUND");
    }
    res.setHeader("Content-Type", file.mime);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).send(file.buffer);
  } catch (error) {
    next(error);
  }
};

const singleParam = (raw: string | string[] | undefined): string =>
  (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";

export const handleGetPublicCms = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bundle = await getPublicCmsBundle();
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.status(200).json({
      success: true,
      data: bundle,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetAdminCms = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bundle = await getAdminCmsBundle();
    res.status(200).json({
      success: true,
      data: bundle,
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateWebsiteContent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = updateWebsiteContentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid website content payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const content = await updateWebsiteContent(parsed.data);
    res.status(200).json({
      success: true,
      data: {
        content,
        message: "Website page content saved and published.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleCreateCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createCourierServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid service payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const service = await createCourierService(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        service,
        message: "Courier service module created.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }

    const parsed = updateCourierServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid service update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const service = await updateCourierService(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        service,
        message: "Courier service module updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteCourierService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Service ID is required.", 400, "INVALID_SERVICE_ID");
    }

    const deleted = await deleteCourierService(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "Courier service module deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleCreateWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createWebsiteFaqSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid FAQ payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const faq = await createWebsiteFaq(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        faq,
        message: "FAQ item created.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("FAQ ID is required.", 400, "INVALID_FAQ_ID");
    }

    const parsed = updateWebsiteFaqSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid FAQ update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const faq = await updateWebsiteFaq(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        faq,
        message: "FAQ item updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteWebsiteFaq = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("FAQ ID is required.", 400, "INVALID_FAQ_ID");
    }

    const deleted = await deleteWebsiteFaq(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "FAQ item deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicPosts = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const posts = await getPublishedPosts();
    res.status(200).json({
      success: true,
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicPostBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slug = singleParam(req.params.slug);
    if (!slug) {
      throw new AppError("Post slug is required.", 400, "INVALID_POST_SLUG");
    }
    const post = await getPublishedPostBySlug(slug);
    res.status(200).json({
      success: true,
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetPublicPostImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Post ID is required.", 400, "INVALID_POST_ID");
    }
    const file = await readWebsitePostCoverImageFile(id);
    if (!file) {
      throw new AppError("Post image not found.", 404, "IMAGE_NOT_FOUND");
    }
    res.setHeader("Content-Type", file.mime);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).send(file.buffer);
  } catch (error) {
    next(error);
  }
};

export const handleCreateWebsitePost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createWebsitePostSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid post payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const post = await createWebsitePost(parsed.data);
    res.status(201).json({
      success: true,
      data: {
        post,
        message: "Post created and saved.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateWebsitePost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Post ID is required.", 400, "INVALID_POST_ID");
    }

    const parsed = updateWebsitePostSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid post update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const post = await updateWebsitePost(id, parsed.data);
    res.status(200).json({
      success: true,
      data: {
        post,
        message: "Post updated.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeleteWebsitePost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Post ID is required.", 400, "INVALID_POST_ID");
    }

    const deleted = await deleteWebsitePost(id);
    res.status(200).json({
      success: true,
      data: {
        ...deleted,
        message: "Post deleted.",
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleUploadWebsitePostImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = singleParam(req.params.id);
    if (!id) {
      throw new AppError("Post ID is required.", 400, "INVALID_POST_ID");
    }
    const post = await uploadWebsitePostCoverImage(id, req.file);
    res.status(200).json({
      success: true,
      data: {
        post,
        message: "Post cover image uploaded.",
      },
    });
  } catch (error) {
    next(error);
  }
};
