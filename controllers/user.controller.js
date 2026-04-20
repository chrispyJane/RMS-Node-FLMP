import {
  handleValidateError,
  handleResponseError,
} from "../utils/handleError.js";
import { sendResponse, sendResponseWithPaginate } from "../utils/response.js";
import * as UserService from "../services/users.service.js";

const getAllUsers = async (req, res) => {
  try {
    const result = await UserService.displayAllUsers(req.query);
    sendResponseWithPaginate(
      res,
      result.status,
      result.result,
      result.message,
      result.data,
      result.paginate
    );
  } catch (error) {
    handleResponseError(res, error);
    console.log(error);
  }
};

const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await UserService.deleteUser(id);
    sendResponse(res, result.status, result.result, result.message);
  } catch (error) {
    handleResponseError(res, error);
    console.log(error);
  }
};

export { getAllUsers, deleteUser };
