import * as categoryQuery from "../models/category.model.js"
import { pagination } from "../utils/pagination.js";

const getAllCategories=async(query)=>{
    let { search="" , sort_by, order, page, per_page } = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE name LIKE ?";
    let params = [];
    params.push(searchPattern);

    //sort
    const validSort = ["created_at", "name"];
    const validOrder = ["ASC", "DESC"];

    sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY ${sort_by} ${order} `;
    // Query data
    const data = await categoryQuery.getAllCategories(whereSQL,params,per_page,offset,sortSQL);
    // const data=categories.map(category => ({
    //   ...category,
    //   is_used: category.is_used==1?true:false
    // }));

    // Query total count
    const count = await categoryQuery.countAllCategories(whereSQL, params);
    const totalItems = count[0].total;

    const paginated = await pagination(page, per_page, totalItems);

    return {
      status: 200,
      result: true,
      message: "Get all Categories Successfully",
      data: data,
      paginate : paginated.pagination
    };
}

const getCategory=async(id)=>{
    const category=await categoryQuery.getCategoryById(id);
    if(category.length===0){
        return { status: 404, result: false, message: 'This Category is not found' };
    }
    return {
      status: 200,
      result: true,
      message: "Get category Successfully",
      data: category[0]
    };

}

const deleteCategory=async(id)=>{
    const category=await categoryQuery.getCategoryById(id);
    if(category.length===0){
        return { status: 404, result: false, message: 'This Category is not found' };
    }

    const usedServiceCategory=await categoryQuery.getServiceByCategoryId(id);
    const usedJobCategory=await categoryQuery.getJobByCategoryId(id);
    if(usedServiceCategory.length!==0 || usedJobCategory.length!==0){
        return { status: 400, result: false, message: 'Cannot delete category that already used' };
    }

    await categoryQuery.deleteCategory(id);

    return {
      status: 200,
      result: true,
      message: "Delete category Successfully"
    };
}
const createCategory=async(name)=>{
  const category=await categoryQuery.getCategoryByName(name);
  if(category.length!==0){
    return { status: 409, result: false, message: 'This category name already exist' };
  }
  const result=await categoryQuery.createCategory([name]);
  return{
    status: 200,
    result: true,
    message: "Create category Successfully",
    data:{
      id:result.insertId,
      name:name
    }
  }

}
const updateCategory=async(name,id)=>{
  const category=await categoryQuery.getCategoryById(id);
  if(category.length===0){
      return { status: 404, result: false, message: 'This category is not found' };
  }
  const existCategory=await categoryQuery.getCategoryByName(name);
  if(existCategory.length!==0){
    return { status: 409, result: false, message: 'This category name already exist' };
  }
  await categoryQuery.updateCategory([name,id]);
  return{
    status: 200,
    result: true,
    message: "Update category Successfully"
  }
}

export{
    getAllCategories,
    getCategory,
    deleteCategory,
    updateCategory,
    createCategory
}