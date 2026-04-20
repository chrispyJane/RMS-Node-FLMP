import {executeQuery}from'../utils/dbQuery.js';

const createService=async(value)=>{
    const sql=`INSERT INTO services
    (title, description, thumbnail, price_min, price_max, freelancer_id) 
    VALUES (?,?,?,?,?,?)`;
    return await executeQuery(sql,value);
}
const createServiceCategory=async(value)=>{
    const sql=`INSERT INTO services_categories
    (service_id, categories_id) 
    VALUES (?,?)`;
    return await executeQuery(sql,value);
}
const resetServiceCategory=async(service_id)=>{
    const sql=`DELETE FROM services_categories WHERE service_id=?`;
    return await executeQuery(sql,[service_id]);
}
const getServiceDetailById=async(id)=>{
    const sql=`SELECT 
            sv.id AS service_id,
            sv.title,
            sv.description,
            sv.thumbnail,
            sv.price_min,
            sv.price_max,
            sv.freelancer_id AS created_by,
            sv.created_at,
            sv.updated_at,
            u.full_name AS freelancer_name,
            u.avatar,
            flp.average_rating,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id
        FROM services sv
        LEFT JOIN users u 
            ON sv.freelancer_id = u.id
        LEFT JOIN freelancer_profiles flp
            ON flp.user_id=u.id
        LEFT JOIN services_categories svc
            ON sv.id = svc.service_id
        LEFT JOIN categories c 
            ON svc.categories_id = c.id
        WHERE sv.id =?
        GROUP BY sv.id
    `;
    return await executeQuery(sql,[id]);
}

const getAllService=async(whereSQL, params, limit, offset, sortSQL)=>{
    const sql=`
        SELECT 
            sv.id AS service_id,
            sv.title,
            sv.description,
            sv.thumbnail,
            sv.price_min,
            sv.price_max,
            sv.freelancer_id AS created_by,
            sv.created_at,
            sv.updated_at,
            u.full_name AS freelancer_name,
            u.avatar,
            flp.average_rating,
            GROUP_CONCAT(c.name) AS categories,
            GROUP_CONCAT(c.id) AS categories_id
        FROM services sv
        LEFT JOIN users u 
            ON sv.freelancer_id = u.id
        LEFT JOIN freelancer_profiles flp
            ON flp.user_id=u.id
        LEFT JOIN services_categories svc
            ON sv.id = svc.service_id
        LEFT JOIN categories c 
            ON svc.categories_id = c.id
        ${whereSQL}
        GROUP BY sv.id
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
}

const countAllServices = async (whereSQL, params) => {
    const sql = `
        SELECT 
            COUNT(DISTINCT sv.id) AS total
        FROM services sv
        LEFT JOIN users u 
            ON sv.freelancer_id = u.id
        LEFT JOIN freelancer_profiles flp
            ON flp.user_id = u.id
        LEFT JOIN services_categories svc
            ON sv.id = svc.service_id
        LEFT JOIN categories c 
            ON svc.categories_id = c.id
        ${whereSQL};
    `;
    return await executeQuery(sql, params);
};

const getServiceById=async(id)=>{
    const sql=`SELECT * FROM services WHERE id=?`;
    return await executeQuery(sql,[id]);
}

const deleteService=async(id)=>{
    const sql=`DELETE FROM services WHERE id=?`;
    return await executeQuery(sql,[id]);
}
const editService=async(value)=>{
    const sql=`UPDATE services SET 
    title=?, description=? ,price_min=? ,price_max=? WHERE id=?`;
    return await executeQuery(sql,value);
}
// const editStatusJob=async(value)=>{
//     const sql=`UPDATE jobs SET status=? WHERE id=?`;
//     return await executeQuery(sql,value);
// }
const editThumbnailService=async(value)=>{
    const sql=`UPDATE services SET thumbnail=? WHERE id=?`;
    return await executeQuery(sql,value);
}

export{
    createService,
    createServiceCategory,
    resetServiceCategory,
    editService,
    getServiceById,
    deleteService,
    editThumbnailService,
    getServiceDetailById,
    getAllService,
    countAllServices
}