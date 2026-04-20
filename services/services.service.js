import * as serviceQuery from "../models/services.model.js";
import * as categoryQuery from "../models/category.model.js";
import { pagination } from "../utils/pagination.js";

import fs from "fs";

const baseUpload=`${process.env.HOST}uploads/`;
const dThumbnail = "defaultThumbnail.jpg";
const path = "./public/uploads/";

const createService = async (user, body) => {
  const userId = user.id;
  const { title, description, price_min, price_max, category } = body;
  for (const cat of category) {
    const existCate = await categoryQuery.getCategoryById(cat);
    if (existCate.length === 0) {
      return {
        status: 404,
        result: false,
        message: `Category id ${cat} is not found!`,
      };
    }
  }
  const service = await serviceQuery.createService([
    title,
    description,
    dThumbnail,
    price_min,
    price_max,
    userId,
  ]);
  const serviceId = service.insertId;
  for (const cat of category) {
    await serviceQuery.createServiceCategory([serviceId, cat]);
  }
  return {
    status: 201,
    result: true,
    message: "Create Service post successfully!",
    data: {
      id: serviceId,
    },
  };
};

const editService = async (body, serviceId) => {
  const { title, description, price_min, price_max, category } = body;
  for (const cat of category) {
    const existCate = await categoryQuery.getCategoryById(cat);
    if (existCate.length === 0) {
      return {
        status: 404,
        result: false,
        message: `Category id ${cat} is not found!`,
      };
    }
  }
  await serviceQuery.editService([
    title,
    description,
    price_min,
    price_max,
    serviceId,
  ]);

  await serviceQuery.resetServiceCategory(serviceId);
  for (const cat of category) {
    await serviceQuery.createServiceCategory([serviceId, cat]);
  }

  return {
    status: 200,
    result: true,
    message: "Edit Service successfully!",
    data: {
      id: serviceId,
    },
  };
};

const editServiceThumbnail = async (thumbnail, serviceId) => {
  const existService = await serviceQuery.getServiceById(serviceId);
  const oldThumbnail = existService[0].thumbnail;
  let file;
  if (!thumbnail) {
    file = oldThumbnail;
  } else {
    const uploadFileName = Date.now() + thumbnail.name;
    let uploadPath = path + uploadFileName;
    thumbnail.mv(uploadPath, (err) => {
      if (err) {
        console.log(err);
      }
      if (
        oldThumbnail &&
        oldThumbnail !== dThumbnail &&
        fs.existsSync(path + oldThumbnail)
      ) {
        fs.unlinkSync(path + oldThumbnail);
      }
    });
    file = uploadFileName;
  }
  await serviceQuery.editThumbnailService([file, serviceId]);
  return {
    status: 200,
    result: true,
    message: "Update Service Thumbnail successfully!",
  };
};

const deleteServiceThumbnail = async (serviceId) => {
  const existService = await serviceQuery.getServiceById(serviceId);
  const oldThumbnail = existService[0].thumbnail;
  if (
    oldThumbnail &&
    oldThumbnail !== dThumbnail &&
    fs.existsSync(path + oldThumbnail)
  ) {
    fs.unlinkSync(path + oldThumbnail); //remove old img
  }
  await serviceQuery.editThumbnailService([dThumbnail, serviceId]);
  return {
    status: 200,
    result: true,
    message: "Delete Service thumbnail successfully!",
  };
};

const deleteService = async (serviceId) => {
  const existService = await serviceQuery.getServiceById(serviceId);
  const oldThumbnail = existService[0].thumbnail;

  await serviceQuery.deleteService(serviceId);
  if (
    oldThumbnail &&
    oldThumbnail !== dThumbnail &&
    fs.existsSync(path + oldThumbnail)
  ) {
    fs.unlinkSync(path + oldThumbnail); //remove old img
  }
  return { status: 200, result: true, message: "Delete Service successfully!" };
};

const getAllService=async(query)=>{
    let { search="" , sort_by, order, page, per_page} = query;
    let { category,price_min, price_max, created_by} = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE sv.title LIKE ?";
    let params = [];
    params.push(searchPattern);

    //-----filter : 
    if (created_by) {
        whereSQL += " AND sv.freelancer_id = ?";
        params.push(created_by);
    }
    if (price_min) {
        whereSQL += " AND sv.price_min >= ?";
        params.push(price_min);
    }

    if (price_max) {
        whereSQL += " AND sv.price_max <= ?";
        params.push(price_max);
    }

    if (category) {
        // const categoryArray = Array.isArray(category) ? category : category.toString().split(",");
        let categoryArray = Array.isArray(category)
            ? category
            : category.toString().replace(/[\[\]]/g, "").split(",");

        // convert to numbers
        categoryArray = categoryArray.map(c => Number(c.trim()));
        const placeholders = categoryArray.map(() => "?").join(",");
        whereSQL += ` AND sv.id IN (
            SELECT service_id 
            FROM services_categories 
            WHERE categories_id IN (${placeholders})
        )`;
        params.push(...categoryArray);
    }

    //sort
    const validSort = ["created_at", "title","price_min"];
    const validOrder = ["ASC", "DESC"];

    sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY sv.${sort_by} ${order} `;

    // Query data
      const rawServices = await serviceQuery.getAllService(
        whereSQL,
        params,
        per_page,
        offset,
        sortSQL
      );

      const dataServices=[];
      for(let i=0;i<rawServices.length;i++){
        const service=rawServices[i];
        const serviceData={
            id:service.service_id,
            title: service.title,
            description:service.description,
            thumbnail:baseUpload+service.thumbnail,
            price_min:service.price_min,
            price_max:service.price_max,
            categories: serviceCategory(service),
            created_by:{
                user_id: service.created_by,
                name:service.freelancer_name,
                average_rating:service.average_rating,
                avatar:baseUpload+service.avatar
            },
            created_at:service.created_at,
            updated_at:service.updated_at
        }
        dataServices.push(serviceData);
      }
      
    
      // Query total count
      const countParam=[...params]
      const count = await serviceQuery.countAllServices(whereSQL, countParam);
      const totalItems = count[0].total;
    
      const paginated = await pagination(page, per_page, totalItems);
      
    
      return {
        status: 200,
        result: true,
        message: "Get all services Successfully",
        data: dataServices,
        paginate : paginated.pagination
      };
}
const getServiceById=async(serviceId)=>{
    const getService=await serviceQuery.getServiceDetailById(serviceId);
    if(getService.length===0){
        return { status: 404, result: false, message: `Service post id: ${serviceId} is not found!`}
    }
    const service=getService[0];

    const serviceData={
        id:service.service_id,
        title: service.title,
        description:service.description,
        thumbnail:baseUpload+service.thumbnail,
        price_min:service.price_min,
        price_max:service.price_max,
        categories: serviceCategory(service),
        created_by:{
            user_id: service.created_by,
            name:service.freelancer_name,
            average_rating:service.average_rating,
            avatar:baseUpload+service.avatar
        },
        created_at:service.created_at,
        updated_at:service.updated_at
    }
    return { status: 200, result: true, message: 'Get Service Detail successfully!', data:serviceData};
}

const serviceCategory = (service) => {
  const categoryIds = service.categories_id
    ? service.categories_id.split(",")
    : [];
  const categoryNames = service.categories ? service.categories.split(",") : [];
  const categories = [];
  for (let j = 0; j < categoryIds.length; j++) {
    categories.push({
      id: Number(categoryIds[j]),
      name: categoryNames[j],
    });
  }
  return categories;
};



export {
  createService,
  editService,
  editServiceThumbnail,
  deleteServiceThumbnail,
  deleteService,
  getServiceById,
  getAllService
};
