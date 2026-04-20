import Joi from 'joi';


const imageValidator = (fieldName) => {
    return Joi.object({
        [fieldName]: Joi.object().optional()
            .custom((value, helpers) => {
                if (!value) {
                    return value;
                }

                // Validate file type
                const validExtensions = ['.jpg', '.jpeg', '.png'];
                const fileExtension = value.name.slice(((value.name.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();

                if (!validExtensions.includes('.' + fileExtension)) {
                    return helpers.message("Invalid file type. Only .jpg, .jpeg, .png are allowed.");
                }

                const maxSizeInMB = 3;
                const fileSizeInMB = value.size / (1024 * 1024); 

                if (fileSizeInMB > maxSizeInMB) {
                    return helpers.message(`File size exceeds the limit of ${maxSizeInMB}MB.`);
                }

                return value; 
            }),
    });
};

const fileValidator = (fieldName) => {
    return Joi.object({
        [fieldName]: Joi.object().optional()
        .custom((file, helpers) => {
            if (!file) return file;

            const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
            const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

            if (!allowedExtensions.includes(extension)) {
                return helpers.message(
                    "Invalid file type. Only PDF, JPG, JPEG, PNG are allowed."
                );
            }

            const MAX_MB = 5;
            const sizeMB = file.size / (1024 * 1024);

            if (sizeMB > MAX_MB) {
                return helpers.message(`File size exceeds ${MAX_MB}MB limit.`);
            }

            return file;
        }),
    }).options({ abortEarly: false });
};

export{
    imageValidator,
    fileValidator
}

