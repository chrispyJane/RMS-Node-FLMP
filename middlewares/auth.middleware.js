import jwt from 'jsonwebtoken';
import moment from 'moment';
import { executeQuery } from '../utils/dbQuery.js';
import {sendResponse} from '../utils/response.js';

const requireAuth = async (req, res, next) => {
  // console.log(req);
  const authHeader = req.headers['authorization'];
  if (!authHeader) return sendResponse(res,401,false,'Authorization header missing') ;

  const token = authHeader.split(' ')[1];
  if (!token) return sendResponse(res,401,false,'Unauthorized : Token missing') ;

  try {
    const decodeToken = jwt.verify(token, process.env.JWT_SECRET);
    // console.log(decodeToken)
    const tokenRecord = await executeQuery(
      'SELECT * FROM users_token WHERE token = ? AND user_id = ?',
      [token, decodeToken.id]
    );
    // console.log(tokenRecord)
    if (tokenRecord.length===0) return sendResponse(res,404,false,'Token does not exist');
    const now=moment();
    const expired_Token=moment(tokenRecord[0].expired_at);


    if (expired_Token.isBefore(now)) return sendResponse(res,400,false,'Token Expired');

    req.user = decodeToken;
    next();
  } catch (error) {
    sendResponse(res,400,false,'Invalid Token');
  }
};



export {requireAuth};
