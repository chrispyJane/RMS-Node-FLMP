import {executeQuery}from'../utils/dbQuery.js';

const createApplication=async(value)=>{
    const sql=`INSERT INTO applications
    (job_id, freelancer_id, message, attachment, status) 
    VALUES (?,?,?,?,?)`;
    return await executeQuery(sql,value);
}
const getApplicationById=async(id)=>{
    const sql=`SELECT * FROM applications WHERE id=?`;
    return await executeQuery(sql,[id]);
}
const getApplicationByFreelancerAndJob=async(value)=>{
    const sql=`SELECT * FROM applications 
    WHERE freelancer_id=? AND job_id=?`;
    return await executeQuery(sql,value);
}
// const getAllApplicationByJobId=async(id)=>{
//     const sql=`SELECT * FROM applications 
//     WHERE job_id=?`;
//     return await executeQuery(sql,[id]);
// }
// const getAllApplicationByfreelancerId=async(id)=>{
//     const sql=`SELECT * FROM applications 
//     WHERE freelancer_id=?`;
//     return await executeQuery(sql,[id]);
// }
const getAllAppForFreelancer=async(whereSQL, params, limit, offset, sortSQL)=>{
    const sql=`SELECT 
            a.*,
            j.title AS job_title,
            j.description AS job_description,
            j.budget AS job_budget,
            j.status AS job_status,
            j.thumbnail
        FROM applications a
        LEFT JOIN jobs j ON a.job_id = j.id 
        ${whereSQL}
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
}
const countAppForFreelancer=async(whereSQL,params)=>{
    const sql = `
    SELECT COUNT(DISTINCT a.id) AS total
    FROM applications a
    LEFT JOIN jobs j ON a.job_id = j.id 
    ${whereSQL}
  `;
  return await executeQuery(sql, params);
}
const getAllApplicationByJobId=async(whereSQL, params, limit, offset, sortSQL)=>{
    const sql=`SELECT 
            a.*,
            u.id AS fl_id,
            u.full_name AS fl_name,
            u.email AS fl_email,
            u.phone AS fl_phone,
            u.avatar AS fl_profile

        FROM applications a
        LEFT JOIN users u ON a.freelancer_id = u.id
        ${whereSQL}
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
    
}
const countAppForEachjob=async(whereSQL,params)=>{
    const sql = `
    SELECT COUNT(DISTINCT a.id) AS total
    FROM applications a
    LEFT JOIN users u ON a.freelancer_id = u.id
    ${whereSQL}
  `;
  return await executeQuery(sql, params);
}
const getDetailAppById=async(id)=>{
    const sql=`SELECT 
            a.*,
            u.id AS fl_id,
            u.full_name AS fl_name,
            u.email AS fl_email,
            u.phone AS fl_phone,
            u.avatar AS fl_profile,
            j.client_id
        FROM applications a
        LEFT JOIN users u ON a.freelancer_id = u.id
        LEFT JOIN jobs j ON a.job_id = j.id 
        WHERE a.id=?
    `
    return await executeQuery(sql,id);
}


const deleteApplication=async(id)=>{
    const sql=`DELETE FROM applications WHERE id=?`;
    return await executeQuery(sql,[id]);
}
const updateStatusApplication=async(value)=>{
    const sql=`UPDATE applications SET status=? WHERE id=?`;
    return await executeQuery(sql,value);
}



export{
    createApplication,
    getApplicationById,
    getApplicationByFreelancerAndJob,
    deleteApplication,
    updateStatusApplication,
    getAllAppForFreelancer,
    countAppForFreelancer,
    getAllApplicationByJobId,
    countAppForEachjob,
    getDetailAppById
}