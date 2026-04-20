import {executeQuery}from'../utils/dbQuery.js';

const createNotification=async(value)=>{
    const sql=`INSERT INTO notifications
    (user_id, title, message, type,target_type,target_id, is_read) 
    VALUES (?,?,?,?,?,?,?)`;
    return await executeQuery(sql,value);
}
const getAllNotification=async(whereSQL, params, limit, offset, sortSQL)=>{
    const sql=`
        SELECT * from notifications
        ${whereSQL}
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
}
const getNotiById=async(id)=>{
    const sql=`
        SELECT * from notifications
        WHERE id=?
    `;
    return await executeQuery(sql,[id]);
}
const updateNotification=async(whereSQL, params)=>{
    const sql=`
        UPDATE notifications SET 
        is_read=? 
        ${whereSQL}
    `;
    return await executeQuery(sql,params);
}
const countAllNotifications = async (whereSQL, params) => {
  const sql = `
    SELECT COUNT(DISTINCT id) AS total
    FROM notifications 
    ${whereSQL}
  `;
  return await executeQuery(sql, params);
};

const deleteNotification=async(id)=>{
    const sql=`DELETE FROM notifications WHERE id=?`;
    return await executeQuery(sql,[id]);
}

export{
    createNotification,
    getAllNotification,
    getNotiById,
    updateNotification,
    countAllNotifications,
    deleteNotification
}