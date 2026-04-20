import {executeQuery}from'../utils/dbQuery.js';
import {pagination} from '../utils/pagination.js';


const createUser=async(value)=> {
    // const result = await executeQuery(
    //     'INSERT INTO users (full_name, email, password, role,avatar) VALUES (?, ?, ?, ?,?)',
    //     [fullName, email, password,role,defaultAvatar]
    // );
    const sql='INSERT INTO users (full_name, email, password, role,avatar) VALUES (?, ?, ?, ?,?)';
    return await executeQuery(sql,value);
    // return result.insertId;
}

const createClientProfile=async(value)=>{
    const sql='INSERT INTO client_profiles (user_id,company_name,location) VALUES (?,?,?)'
    // const result=await executeQuery(sql,[user_id,company_name,location]);
    return await executeQuery(sql,value);
    // return result.insertId;
}

const createFreelancerProfile=async(value)=>{
    const sql='INSERT INTO freelancer_profiles (user_id) VALUES (?)'
    // const result=await executeQuery(sql,[user_id]);
    return await executeQuery(sql,value);

    // return result.insertId;
}

const getFreelancerByUserId=async(user_id)=>{
    const sql=`SELECT 
                fp.user_id as user_id,
                fp.id AS freelancer_id,
                fp.portfolio_link AS link,
                fp.average_rating AS rating,
                fp.rating_updated_at AS rating_updated_at,
                fs.id AS ownSkill_id,
                s.id AS skill_id,
                s.name AS skill_name
            FROM freelancer_profiles fp
            LEFT JOIN freelancer_skills fs 
                ON fp.user_id = fs.freelancer_id
            LEFT JOIN skills s 
                ON fs.skill_id = s.id
            WHERE fp.user_id = ?`;
    return await executeQuery(sql,[user_id]);
}
const getClientByUserId=async(user_id)=>{
    const sql='SELECT * FROM client_profiles WHERE user_id=?';
    // const result=await executeQuery(sql,[user_id]);
    return await executeQuery(sql,[user_id]);
    // return result[0];
}
const getUserByPhone=async(phone)=>{
    const sql='SELECT * FROM users WHERE phone=?';
    // const result=await executeQuery(sql,[phone]);
    return await executeQuery(sql,[phone]);
    // return result[0];
}


const getUserByEmail=async(email)=> {
    const sql='SELECT * FROM users WHERE email = ?';
    return await executeQuery(sql, [email]);
    // return result[0];
}

const createOTP=async(value)=> {
    const sql='REPLACE INTO users_otp (email, otp, otp_verified, expired_at) VALUES (?, ?, ?, ?)';
    // const result= await executeQuery(
    //     'REPLACE INTO users_otp (email, otp, otp_verified, expired_at) VALUES (?, ?, 1, ?)',
    //     [email, otp, expired_at]
    // );
    return await executeQuery(sql,value);

    // return result.insertId;
}

const getOTP=async(value)=>{
    const sql='SELECT * FROM users_otp WHERE email = ? AND otp = ?';
    // const result = await executeQuery(
    //     'SELECT * FROM users_otp WHERE email = ? AND otp = ?',
    //     [email, otp]
    // );
    // return result[0];
    return await executeQuery(sql,value);
}

const verifyOTP=async(id)=> {
    const sql='UPDATE users_otp SET otp_verified = 2 WHERE id = ?';
    return await executeQuery(sql,[id]);
}

// Update password
const resetPassword=async(otpId,userId, newPassword)=> {
    await updatePassword([newPassword,userId]);
    const sql='DELETE FROM users_otp WHERE id = ?';
    return await executeQuery(sql, [otpId]);
}
const updatePassword=async(value)=>{
    const sql='UPDATE users SET password = ? WHERE id = ?';
    // return await executeQuery(sql,[newPassword, userId]);
    return await executeQuery(sql,value);
}

const insertToken=async(value)=>{
    const sql='INSERT INTO users_token (user_id,token,expired_at) VALUE (?,?,?)';
    return await executeQuery(sql,value);
}
const deleteToken=async(value)=>{
    const sql='DELETE FROM users_token WHERE user_id = ? AND token=?';
    // const result=await executeQuery('DELETE FROM users_token WHERE user_id = ? AND token=?', [userId,token]);
    return await executeQuery(sql,value);
}

const getUserById=async(userId)=>{
    const sql='SELECT * FROM users WHERE id=?';
    return await executeQuery(sql,[userId]);
}

const updateUserInfo=async(value)=>{
    const sql=`UPDATE users SET full_name=?, email=?, phone=?,bio=?,
        telegram_link = ?,
        facebook_link = ?,
        instagram_link = ?,
        linkedin_link = ?,
        twitter_link = ?
     WHERE id=?`
    return await executeQuery(sql,value);
}

const updateUserImage=async(value)=>{
    const sql='UPDATE users SET avatar=? WHERE id=?'
    return await executeQuery(sql,value);
}

const deleteUser=async(userId)=>{
    const sql='DELETE FROM users WHERE id=?'
    return await executeQuery(sql,userId);
}

const getAllUsers = async (whereSQL, params, limit, offset, sortSQL) => {
  const sql = `
    SELECT id, full_name, email, role,avatar, created_at,updated_at
    FROM users
    ${whereSQL}
    ${sortSQL}
    LIMIT ? OFFSET ?
  `;
  return await executeQuery(sql, [...params, limit, offset]);
};

const countAllUsers = async (whereSQL, params) => {
  const sql = `
    SELECT COUNT(*) AS total
    FROM users
    ${whereSQL}
  `;
  return await executeQuery(sql, params);
};
const updateClientProfile=async(value)=>{
    const sql='UPDATE client_profiles SET company_name = ? , location=? WHERE user_id=? '
    return await executeQuery(sql,value);
}

const updateFreelancerProfile=async(value)=>{
    const sql='UPDATE freelancer_profiles SET portfolio_link = ? , updated_at=NOW() WHERE user_id=?'
    return await executeQuery(sql,value);
}







export{
    createUser,
    createClientProfile,
    createFreelancerProfile,
    getUserByEmail,
    getUserByPhone,
    getFreelancerByUserId,
    getClientByUserId,
    getOTP,
    createOTP,
    verifyOTP,
    resetPassword,
    updatePassword,
    insertToken,
    deleteToken,
    updateUserInfo,
    updateUserImage,
    deleteUser,
    getAllUsers,
    countAllUsers,
    getUserById,
    updateClientProfile,
    updateFreelancerProfile
};

