import Joi from 'joi';

const jobValidator = Joi.object({
  title: Joi.string().max(255).trim().required(),
  description: Joi.string().trim().required(),
  budget: Joi.number().precision(2).positive().max(99999999.99).required().messages({
        "number.base": "Budget must be a number",
        "number.max": "Budget cannot exceed 99999999.99",
        "number.positive": "Budget must be greater than 0",
        "number.precision": "Budget can have at most 2 decimal places"}),
  deadline: Joi.date().iso().required().messages({
      "date.base": "Deadline must be a valid date",
      "date.format": "Deadline must be in YYYY-MM-DD format",
      "any.required": "Deadline is required"
    }),
  tag: Joi.number().valid(1, 2).required(),
  category: Joi.array().items(Joi.number()).min(1).required()
}).options({ abortEarly: false });

const jobStatusValidator = Joi.object({
  status: Joi.string()
    .valid("open", "hired", "completed")
    .required()
    .messages({
      "any.only": "Status must be one of: open, hired, completed",
      "any.required": "Status is required"
    })
});

const applyJobValidator=Joi.object({
  message: Joi.string()
    .trim()
    .required()
    .messages({
        "string.base": "Message must be a text",
        "string.empty": "Message cannot be empty",
        "any.required": "Message is required"
    })
}).options({allowUnknown: true,abortEarly: false })

const ServiceValidator = Joi.object({
  title: Joi.string().max(255).trim().required(),
  description: Joi.string().trim().required(),
  price_min: Joi.number().precision(2).positive().max(99999999.99).required().messages({
        "number.base": "price_min must be a number",
        "number.max": "price_min cannot exceed 99999999.99",
        "number.positive": "price_min must be greater than 0",
        "number.precision": "price_min can have at most 2 decimal places"}),
  price_max: Joi.number().precision(2).positive().min(Joi.ref("price_min")).max(99999999.99).required().messages({
        "number.base": "price_max must be a number",
        "number.max": "price_max cannot exceed 99999999.99",
        "number.min": "price_max Must be greater than price_min",
        "number.positive": "price_max must be greater than 0",
        "number.precision": "price_max can have at most 2 decimal places"}),
  category: Joi.array().items(Joi.number()).min(1).required()
}).options({ abortEarly: false });

export {
    jobValidator,
    jobStatusValidator,
    applyJobValidator,
    ServiceValidator
}
