// utils/pagination.js

// export const pagination=async(sql,countSql,params=[], filters = {}, options = {})=> {
//   const {
//     searchField = "name",
//     allowedSortFields = ["created_at"],
//     sort_by,
//     sort_order,
//     page = 1,
//     per_page = 10
//   } = options;

//   let whereClause = `WHERE ${searchField} LIKE ?` ;
//   let searchPattern='';
//   // Search
//   if (filters.search) {
//     searchPattern=`%${filters.search}%`
//   }
  
//   const filterParams = [...params,searchPattern];

//   // Dynamic filters
//   if (filters.filterBy) {
//     for (const key in filters.filterBy) {
//       if (filters.filterBy[key]) {
//         whereClause += ` AND ${key} = ? `;
//         params.push(filters.filterBy[key]);
//       }
//     }
//   }

//   // Sorting
//   const sortField = allowedSortFields.includes(sort_by)
//     ? sort_by
//     : allowedSortFields[0];

//   const order = ["ASC", "DESC"].includes((sort_order || "").toUpperCase())
//     ? sort_order.toUpperCase()
//     : "DESC";

//   // Pagination
//   const offset = (page - 1) * per_page;

//   // --- COUNT query ---
//   const DatacountSql = `
//       ${countSql} 
//       ${whereClause}
//   `;
//   const countRows = await db.query(DatacountSql, params);
//   const total = countRows[0].total;
//   const total_page = Math.ceil(total / per_page);

//   // --- DATA query ---
//   const dataSql = `
//       ${sql} 
//       ${whereClause}
//       ORDER BY ${sortField} ${order}
//       LIMIT ? OFFSET ?
//   `;

//   const dataParams = [...filterParams, per_page, offset];
//   const data = await db.query(dataSql, dataParams);

//   return {
//     data,
//     total,
//     total_page,
//     page: Number(page),
//     per_page: Number(per_page)
//   };
// }

// /**
//  * Build a standard pagination response
//  * 
//  * @param {Array} data - paginated rows
//  * @param {number} page - current page
//  * @param {number} perPage - items per page
//  * @param {number} totalItems - total number of records
//  */
export const pagination = (page, perPage, totalItems) => {
  const totalPages = Math.ceil(totalItems / perPage);
  return {
    pagination: {
      page:page,
      per_page: perPage,
      total_items: totalItems,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_prev: page > 1
    }
  };
};


