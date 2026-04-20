import Joi from 'joi';

const regLink = /(http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
const passwordRegex=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{6,}$/;

const clientProfileValidator = Joi.object({
  company_name: Joi.string().trim().min(4).required(),
  location: Joi.string().required()
}).options({ abortEarly: false , allowUnknown: true });

const freelancerProfileValidator=Joi.object({
    portfolio_link:Joi.string().pattern(regLink).allow('').optional().messages({
        'string.pattern.base': `"portfolio link" must be a valid URL`
    })
}).options({ abortEarly: false , allowUnknown: true });

export const profileSchemas = {
  1: clientProfileValidator,
  2: freelancerProfileValidator,
  3: Joi.object({}).options({ abortEarly: false , allowUnknown: true }) //admin
};

export const userProfileSchema=Joi.object({
    full_name: Joi.string().trim().min(4).required(),
    email: Joi.string().email().required(),
    phone:Joi.string().pattern(/^[0-9]{9,10}$/).allow('', null),
    bio:Joi.string().allow('', null),
    telegram_link: Joi.string().uri().allow('', null),
    facebook_link: Joi.string().uri().allow('', null),
    instagram_link: Joi.string().uri().allow('', null),
    linkedin_link: Joi.string().uri().allow('', null),
    twitter_link: Joi.string().uri().allow('', null),
}).options({ abortEarly: false , allowUnknown: true });

export const editUserValidator = (body,role) => {
  const baseResult = userProfileSchema.validate(body);
  if (baseResult.error) return baseResult;

  const profileSchema = profileSchemas[role];
  if (!profileSchema) return { error: { details: [{ message: 'Invalid role' }] } };

  const profileResult = profileSchema.validate(body);
  if (profileResult.error) return profileResult;
  // console.log(baseResult);
  // console.log(profileResult);
  return {data: {...baseResult.value, ...profileResult.value }};
};

export const editPasswordValidator=Joi.object({
  old_pass: Joi.string().required().messages({
      'string.empty': 'Old password is required.'
  }),
  new_pass: Joi.string().min(6).max(255).pattern(passwordRegex).required().messages({
      'string.empty': 'New password is required.',
      'string.min': 'New password must be at least 6 characters long.',
      'string.max': 'New password cannot exceed 255 characters.',
      'string.pattern.base': 'New password must include at least one uppercase letter, one lowercase letter, one digit, and one special character.',
  }),
  confirm_pass: Joi.string().valid(Joi.ref("new_pass")).required().messages({
      "any.only": "New password and confirm password must match",
      "any.required": "Confirm Password is required",
  }),
}).options({ abortEarly: false ,allowUnknown: true });


export const addReviewValidator = Joi.object({
    job_id: Joi.number().required(),
    freelancer_id: Joi.number().required(),
    rating: Joi.number().min(1).max(5).required(),
    comment: Joi.string().allow("").optional()
}).options({ abortEarly: false});




