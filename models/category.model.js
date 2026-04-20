import {executeQuery}from'../utils/dbQuery.js';

const getAllCategories=async(whereSQL, params, limit, offset, sortSQL)=>{
    console.log(whereSQL, params, limit, offset, sortSQL)
    // const sql=`
    //     SELECT * from categories
    //     ${whereSQL} 
    //     ${sortSQL}
    //     LIMIT ? OFFSET ?
    // `;
    const sql = `
    SELECT 
      c.*,
      IF(COUNT(sc.categories_id) > 0 OR COUNT(jc.categories_id) > 0, TRUE, FALSE) AS is_used
    FROM categories c
    LEFT JOIN services_categories sc 
      ON sc.categories_id = c.id
    LEFT JOIN job_categories jc 
      ON jc.categories_id = c.id
    ${whereSQL}
    GROUP BY c.id
    ${sortSQL}
    LIMIT ? OFFSET ?
  `;
    return await executeQuery(sql,[...params, limit, offset]);
}
// const getAllCategories=async(whereSQL,params,limit,offset,sortSQL)=>{
//     console.log(whereSQL,params,limit,offset,sortSQL);
//     console.log(whereSQL,params,limit,offset,sortSQL);
//     console.log(whereSQL,params,limit,offset,sortSQL);
// }
const countAllCategories = async (whereSQL, params) => {
    const sql = `
        SELECT COUNT(*) AS total
        FROM categories
        ${whereSQL}
    `;
    return await executeQuery(sql, params);
};
const getCategoryById=async(id)=>{
    const sql=`
    SELECT 
      c.*,
      IF(COUNT(sc.categories_id) > 0 OR COUNT(jc.categories_id) > 0, TRUE, FALSE) AS is_used
    FROM categories c
    LEFT JOIN services_categories sc 
      ON sc.categories_id = c.id
    LEFT JOIN job_categories jc 
      ON jc.categories_id = c.id
    WHERE c.id=?
    GROUP BY c.id `;
    return await executeQuery(sql,[id]);
}
const getCategoryByName=async(name)=>{
    const sql=`SELECT * from categories WHERE name LIKE ?`;
    return await executeQuery(sql,[name]);
}
const createCategory=async(value)=>{
    const sql=`INSERT INTO categories(name) VALUES (?)`;
    return await executeQuery(sql,value);
}

const updateCategory=async(value)=>{
    const sql=`UPDATE categories SET name=? WHERE id=?`;
    return await executeQuery(sql,value);
}
const deleteCategory=async(id)=>{
    const sql=`DELETE from categories WHERE id=?`;
    return await executeQuery(sql,[id]);
}

const getJobByCategoryId=async(category_id)=>{
    const sql=`SELECT * FROM job_categories WHERE categories_id=?`;
    return await executeQuery(sql,[category_id]);
}

const getServiceByCategoryId=async(category_id)=>{
    const sql=`SELECT * FROM services_categories WHERE categories_id=?`;
    return await executeQuery(sql,[category_id]);
}
export{
    getAllCategories,
    countAllCategories,
    getCategoryById,
    getCategoryByName,
    createCategory,
    updateCategory,
    deleteCategory,
    getJobByCategoryId,
    getServiceByCategoryId
}