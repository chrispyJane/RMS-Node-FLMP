import Joi from 'joi';

import {profileSchemas} from'./profile.validator.js'

const passwordRegex=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{6,}$/;
const regLink = /(http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
const baseSchema = Joi.object({
  fullName: Joi.string().trim().min(4).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(255).pattern(passwordRegex).required().messages({
    'string.empty': 'Password is required.',
    'string.min': 'Password must be at least 6 characters long.',
    'string.max': 'Password cannot exceed 255 characters.',
    'string.pattern.base': 'Password must include at least one uppercase letter, one lowercase letter, one digit, and one special character.',
  }),
  role: Joi.number().valid(1, 2).required().messages({
    'any.only': 'Role must be either 1 (client) or 2 (freelancer).',
    'any.required': 'Role is required.',
  }),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required().messages({
    "any.only": "Password and confirm password must match",
    "any.required": "Confirm Password is required",
  }),
}).options({ abortEarly: false ,allowUnknown: true });

const signUpValidator = (body) => {
  const baseResult = baseSchema.validate(body);
  if (baseResult.error) return baseResult;

  const profileSchema = profileSchemas[body.role];
  if (!profileSchema) return { error: { details: [{ message: 'Invalid role' }] } };

  // return profileSchema.validate(body, { abortEarly: false,allowUnknown: true  });
  const profileResult = profileSchema.validate(body);
  if (profileResult.error) return profileResult;
  // console.log(profileResult)

  return { data: { ...baseResult.value, ...profileResult.value } };
};

const signInValidator = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  rememberMe: Joi.boolean().required(),
}).options({ abortEarly: false });

const forgotPassValidator = Joi.object({
  email: Joi.string().email().required(),
}).options({ abortEarly: false });

const verifyOtpValidator = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().required(),
}).options({ abortEarly: false });

const resetPassValidator = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
  confirmNewPassword: Joi.string()
    .valid(Joi.ref("newPassword"))
    .required()
    .messages({
      "any.only": "Password and confirm password must match",
      "any.required": "Confirm Password is required",
    }),
}).options({ abortEarly: false });

export{
    signInValidator,
    signUpValidator,
    verifyOtpValidator,
    resetPassValidator,
    forgotPassValidator
}