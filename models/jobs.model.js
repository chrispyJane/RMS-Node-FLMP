import {executeQuery}from'../utils/dbQuery.js';

const createJob=async(value)=>{
    const sql=`INSERT INTO jobs
    (title, description, thumbnail, budget, deadline, tag, status, client_id) 
    VALUES (?,?,?,?,?,?,?,?)`;
    return await executeQuery(sql,value);
}
const createJobCategory=async(value)=>{
    const sql=`INSERT INTO job_categories
    (job_id, categories_id) 
    VALUES (?,?)`;
    return await executeQuery(sql,value);
}
const resetJobCategory=async(job_id)=>{
    const sql=`DELETE FROM job_categories WHERE job_id=?`;
    return await executeQuery(sql,[job_id]);
}
const getJobDetailById=async(id,userId)=>{
    const sql=`SELECT 
            j.id AS job_id,
            j.title,
            j.description,
            j.thumbnail,
            j.budget,
            j.deadline,
            j.tag,
            j.status,
            j.client_id AS user_id,
            j.created_at,
            j.updated_at,
            cp.id AS client_id,
            u.full_name AS client_name,
            u.avatar,
            cp.company_name,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id,
            EXISTS (
                SELECT 1
                FROM applications ja
                WHERE ja.job_id = j.id
                AND ja.freelancer_id = ${userId}
            ) AS is_applied
        FROM jobs j
        LEFT JOIN users u 
            ON j.client_id = u.id
        LEFT JOIN client_profiles cp
            ON cp.user_id=u.id
        LEFT JOIN job_categories jc 
            ON j.id = jc.job_id
        LEFT JOIN categories c 
            ON jc.categories_id = c.id
        WHERE j.id =?
        GROUP BY j.id
    `;
    return await executeQuery(sql,[id]);
}
const getJobDetailByIdPublic=async(id)=>{
    const sql=`SELECT 
            j.id AS job_id,
            j.title,
            j.description,
            j.thumbnail,
            j.budget,
            j.deadline,
            j.tag,
            j.status,
            j.client_id AS user_id,
            j.created_at,
            j.updated_at,
            cp.id AS client_id,
            u.full_name AS client_name,
            u.avatar,
            cp.company_name,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id,
            0 AS is_applied
        FROM jobs j
        LEFT JOIN users u 
            ON j.client_id = u.id
        LEFT JOIN client_profiles cp
            ON cp.user_id=u.id
        LEFT JOIN job_categories jc 
            ON j.id = jc.job_id
        LEFT JOIN categories c 
            ON jc.categories_id = c.id
        WHERE j.id =?
        GROUP BY j.id
    `;
    return await executeQuery(sql,[id]);
}

const getAllJob=async(whereSQL, params, limit, offset, sortSQL,userId)=>{
    const sql=`
        SELECT 
            j.id AS job_id,
            j.title,
            j.description,
            j.thumbnail,
            j.budget,
            j.deadline,
            j.tag,
            j.status,
            j.client_id AS user_id,
            j.created_at,
            j.updated_at,
            cp.id AS client_id,
            u.full_name AS client_name,
            u.avatar,
            cp.company_name,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id,
            EXISTS (
                SELECT 1
                FROM applications ja
                WHERE ja.job_id = j.id
                AND ja.freelancer_id = ${userId}
            ) AS is_applied
        FROM jobs j
        LEFT JOIN users u 
            ON j.client_id = u.id
        LEFT JOIN client_profiles cp
            ON cp.user_id=u.id
        LEFT JOIN job_categories jc 
            ON j.id = jc.job_id
        LEFT JOIN categories c 
            ON jc.categories_id = c.id 
        ${whereSQL}
        GROUP BY j.id
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
}
const getAllJobPublic = async (whereSQL,params,limit,offset,sortSQL) => {
    const sql = `
        SELECT 
            j.id AS job_id,
            j.title,
            j.description,
            j.thumbnail,
            j.budget,
            j.deadline,
            j.tag,
            j.status,
            j.client_id AS user_id,
            j.created_at,
            j.updated_at,

            cp.id AS client_id,
            u.full_name AS client_name,
            u.avatar,
            cp.company_name,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id,
            0 AS is_applied

        FROM jobs j
        LEFT JOIN users u 
            ON j.client_id = u.id
        LEFT JOIN client_profiles cp
            ON cp.user_id = u.id
        LEFT JOIN job_categories jc 
            ON j.id = jc.job_id
        LEFT JOIN categories c 
            ON jc.categories_id = c.id 

        ${whereSQL}
        GROUP BY j.id
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;

    return await executeQuery(sql, [
        ...params,
        limit,
        offset
    ]);
};


const countAllJobs = async (whereSQL, params) => {
  const sql = `
    SELECT COUNT(DISTINCT j.id) AS total
    FROM jobs j
    LEFT JOIN job_categories jc 
        ON j.id = jc.job_id
    LEFT JOIN categories c 
        ON jc.categories_id = c.id
    ${whereSQL}
  `;
  return await executeQuery(sql, params);
};

const getJobById=async(id)=>{
    const sql=`SELECT * FROM jobs WHERE id=?`;
    return await executeQuery(sql,[id]);
}

const deleteJob=async(id)=>{
    const sql=`DELETE FROM jobs WHERE id=?`;
    return await executeQuery(sql,[id]);
}
const editJob=async(value)=>{
    const sql=`UPDATE jobs SET 
    title=?, description=? ,budget=? ,deadline=? ,tag=? WHERE id=?`;
    return await executeQuery(sql,value);
}
const editStatusJob=async(value)=>{
    const sql=`UPDATE jobs SET status=? WHERE id=?`;
    return await executeQuery(sql,value);
}
const editThumbnailJob=async(value)=>{
    const sql=`UPDATE jobs SET thumbnail=? WHERE id=?`;
    return await executeQuery(sql,value);
}

const summaryClientJob=async(id)=>{
    const sql=`SELECT 
            COUNT(*) AS total_jobs,
            SUM(status = 1) AS open_jobs,
            SUM(status = 2) AS hired_jobs,
            SUM(status = 3) AS completed_jobs
        FROM jobs
        WHERE client_id = ?`;
    return executeQuery(sql,[id]);
}

export{
    createJob,
    createJobCategory,
    resetJobCategory,
    getJobById,
    getJobDetailById,
    getJobDetailByIdPublic,
    deleteJob,
    getAllJob,
    getAllJobPublic,
    countAllJobs,
    editJob,
    editStatusJob,
    editThumbnailJob,
    summaryClientJob
}