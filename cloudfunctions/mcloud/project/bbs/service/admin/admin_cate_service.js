/**
 * Notes: 活动后台管理
 * Ver : CCMiniCloud Framework 2.0.1 ALL RIGHTS RESERVED BY vx0616z (wechat)
 * Date: 06-23 07:48:00 
 */

const BaseProjectAdminService = require('./base_project_admin_service.js');
const util = require('../../../../framework/utils/util.js');
const dataUtil = require('../../../../framework/utils/data_util.js');
const Cate1Model = require('../../model/cate1_model.js');
const Cate2Model = require('../../model/cate2_model.js');
const ProductModel = require('../../model/product_model.js');

class AdminCateService extends BaseProjectAdminService {

	/************** 分类1 BEGIN ********************* */
	async vouchCate1(id, vouch) {
		await Cate1Model.edit(id, {
			CATE1_VOUCH: vouch
		});
	}

	async sortCate1(id, sort) {
		await Cate1Model.edit(id, {
			CATE1_ORDER: sort
		});
	}

	async statusCate1(id, status) {
		await Cate1Model.edit(id, {
			CATE1_STATUS: status
		});
	}

	async getAdminCate1List({
		search, // 搜索条件
		sortType, // 搜索菜单
		sortVal, // 搜索菜单
		orderBy, // 排序
		whereEx, //附加查询条件
		page,
		size,
		isTotal = true,
		oldTotal
	}) {

		orderBy = orderBy || {
			'CATE1_ORDER': 'asc',
			'CATE1_ADD_TIME': 'desc'
		};
		let fields = '*';

		let where = {};
		where.and = {
			_pid: this.getProjectId() //复杂的查询在此处标注PID
		};

		if (util.isDefined(search) && search) {
			where.or = [{
				CATE1_TITLE: ['like', search]
			},];

		} else if (sortType && util.isDefined(sortVal)) {
			// 搜索菜单
			switch (sortType) {
				case 'status':
					// 按类型
					where.and.CATE1_STATUS = Number(sortVal);
					break;
				case 'vouch': {
					where.and.CATE1_VOUCH = 1;
					break;
				}
			}
		}

		return await Cate1Model.getList(where, fields, orderBy, page, size, isTotal, oldTotal);
	}

	async delCate1(id) {
		await Cate1Model.del(id);
	}

	async insertCate1({
		title,
		order,
		forms
	}) {
		// 从表单中提取描述信息
		let desc = '';
		if (forms && Array.isArray(forms)) {
			let descField = dataUtil.getDataByKey(forms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE1_TITLE: title,
			CATE1_ORDER: order,
			CATE1_FORMS: forms,
			CATE1_STATUS: 1,
			CATE1_VOUCH: 0,
			CATE1_CNT: 0,
			CATE1_OBJ: {
				desc: desc
			}
		};

		return await Cate1Model.insert(data);
	}

	async getCate1Detail(id) {
		let fields = '*';

		let cate1 = await Cate1Model.getOne(id, fields);
		if (!cate1) return null;

		return cate1;
	}

	async editCate1({
		id,
		title,
		order,
		forms }) {

		// 从表单中提取描述信息
		let desc = '';
		if (forms && Array.isArray(forms)) {
			let descField = dataUtil.getDataByKey(forms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE1_TITLE: title,
			CATE1_ORDER: order,
			CATE1_FORMS: forms,
			CATE1_OBJ: {
				desc: desc
			}
		};

		await Cate1Model.edit(id, data);
	}

	async updateCate1Forms({
		id,
		hasImageForms
	}) {
		// 从表单中提取描述信息
		let desc = '';
		if (hasImageForms && Array.isArray(hasImageForms)) {
			let descField = dataUtil.getDataByKey(hasImageForms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE1_FORMS: hasImageForms,
			CATE1_OBJ: {
				desc: desc
			}
		};

		await Cate1Model.edit(id, data);
	}

	// 更新现有分类的OBJ字段
	async updateCate1Obj() {
		let cate1List = await Cate1Model.getAll({}, '*');
		
		console.log('开始更新分类OBJ字段，共' + cate1List.length + '条记录');
		
		for (let k in cate1List) {
			let cate1 = cate1List[k];
			let forms = cate1.CATE1_FORMS;
			
			console.log('处理分类:', cate1.CATE1_TITLE, '表单:', forms);
			
			// 从表单中提取描述信息
			let desc = '';
			if (forms && Array.isArray(forms)) {
				let descField = dataUtil.getDataByKey(forms, 'mark', 'desc');
				if (descField) {
					desc = descField.val || '';
					console.log('提取到描述:', desc);
				}
			}

			// 更新OBJ字段
			let data = {
				CATE1_OBJ: {
					desc: desc
				}
			};

			console.log('更新数据:', data);
			await Cate1Model.edit(cate1._id, data);
			console.log('分类', cate1.CATE1_TITLE, '更新完成');
		}
		
		return cate1List.length;
	}
	/************** 分类1 END ********************* */


	/************** 分类2 BEGIN ********************* */
	async sortCate2(id, sort) {
		await Cate2Model.edit(id, {
			CATE2_ORDER: sort
		});
	}

	async statusCate2(id, status) {
		await Cate2Model.edit(id, {
			CATE2_STATUS: status
		});
	}

	async getAdminCate2List({
		cate1Id,
		search, // 搜索条件
		sortType, // 搜索菜单
		sortVal, // 搜索菜单
		orderBy, // 排序
		whereEx, //附加查询条件
		page,
		size,
		isTotal = true,
		oldTotal
	}) {

		orderBy = orderBy || {
			'CATE2_ORDER': 'asc',
			'CATE2_ADD_TIME': 'desc'
		};
		let fields = '*';

		let where = {};
		where.and = {
			CATE2_CATE1_ID: cate1Id
		};

		if (util.isDefined(search) && search) {
			where.or = [{
				CATE2_TITLE: ['like', search]
			},];

		} else if (sortType && util.isDefined(sortVal)) {
			// 搜索菜单
			switch (sortType) {
				case 'status':
					// 按类型
					where.and.CATE2_STATUS = Number(sortVal);
					break;
			}
		}

		return await Cate2Model.getList(where, fields, orderBy, page, size, isTotal, oldTotal);
	}

	async delCate2(id) {
		await Cate2Model.del(id);
	}

	async insertCate2({
		title,
		cate1Id,
		order,
		forms
	}) {
		// 从表单中提取描述信息
		let desc = '';
		if (forms && Array.isArray(forms)) {
			let descField = dataUtil.getDataByKey(forms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE2_TITLE: title,
			CATE2_CATE1_ID: cate1Id,
			CATE2_ORDER: order,
			CATE2_FORMS: forms,
			CATE2_STATUS: 1,
			CATE2_CNT: 0,
			CATE2_OBJ: {
				desc: desc
			}
		};

		return await Cate2Model.insert(data);
	}

	async getCate2Detail(id) {
		let fields = '*';

		let cate2 = await Cate2Model.getOne(id, fields);
		if (!cate2) return null;

		return cate2;
	}

	async editCate2({
		id,
		title,
		order,
		forms
	}) {

		// 从表单中提取描述信息
		let desc = '';
		if (forms && Array.isArray(forms)) {
			let descField = dataUtil.getDataByKey(forms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE2_TITLE: title,
			CATE2_ORDER: order,
			CATE2_FORMS: forms,
			CATE2_OBJ: {
				desc: desc
			}
		};

		await Cate2Model.edit(id, data);
	}

	async updateCate2Forms({
		id,
		hasImageForms
	}) {
		// 从表单中提取描述信息
		let desc = '';
		if (hasImageForms && Array.isArray(hasImageForms)) {
			let descField = dataUtil.getDataByKey(hasImageForms, 'mark', 'desc');
			if (descField) {
				desc = descField.val || '';
			}
		}

		let data = {
			CATE2_FORMS: hasImageForms,
			CATE2_OBJ: {
				desc: desc
			}
		};

		await Cate2Model.edit(id, data);
	}
	/************** 分类2 END ********************* */

}

module.exports = AdminCateService;