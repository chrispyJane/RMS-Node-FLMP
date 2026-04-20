import { sendResponse } from "../utils/response.js";
import * as jobQuery from "../models/jobs.model.js";
import * as serviceQuery from "../models/services.model.js";

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return sendResponse(res, 401, false, "Unauthorized");
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendResponse(
        res,
        403,
        false,
        "Forbidden: You do not have permission to do this action"
      );
    }
    next();
  };
};

const checkJobOwner = async (req, res, next) => {
  const userId = req.user.id;
  const jobId = req.params.id;
  const existJob = await jobQuery.getJobById(jobId);
  if (existJob.length === 0) {
    return sendResponse(res, 404, false, `Job id ${jobId} is not found `);
  }
  if (existJob[0].client_id !== userId) {
    return sendResponse(
      res,
      403,
      false,
      `You do not have permission to do this action ( Only Owner can do it)`
    );
  }
  next();
};

const checkJobOwnerOrAdmin=async(req, res, next) => {
  const userId = req.user.id;
  const jobId = req.params.id;
  const existJob = await jobQuery.getJobById(jobId);
  if (existJob.length === 0) {
    return sendResponse(res, 404, false, `Job id ${jobId} is not found `);
  }
  if (existJob[0].client_id !== userId && req.user.role !== 3) {
    return sendResponse(
      res,
      403,
      false,
      `You do not have permission to do this action ( Only Owner/Admin can do it)`
    );
  }
  next();
};

const checkServiceOwner = async (req, res, next) => {
  const userId = req.user.id;
  const serviceId = req.params.id;
  const existService = await serviceQuery.getServiceById(serviceId);
  if (existService.length === 0) {
    return sendResponse(
      res,
      404,
      false,
      `Service post id ${serviceId} is not found `
    );
  }
  if (existService[0].freelancer_id !== userId) {
    return sendResponse(
      res,
      403,
      false,
      `You do not have permission to do this action ( Only Owner can do it)`
    );
  }
  next();
};
const checkServiceOwnerOrAdmin=async (req, res, next) => {
  const userId = req.user.id;
  const serviceId = req.params.id;
  const existService = await serviceQuery.getServiceById(serviceId);
  if (existService.length === 0) {
    return sendResponse(
      res,
      404,
      false,
      `Service post id ${serviceId} is not found `
    );
  }
  if (existService[0].freelancer_id !== userId && req.user.role !== 3) {
    return sendResponse(
      res,
      403,
      false,
      `You do not have permission to do this action ( Only Owner/Admin can do it)`
    );
  }
  next();
};

export { 
  authorizeRoles, 
  checkJobOwner, 
  checkServiceOwner,
  checkJobOwnerOrAdmin,
  checkServiceOwnerOrAdmin
};
