/**
 * Notes: 云操作类库
 * Ver : CCMiniCloud Framework 2.3.1 ALL RIGHTS RESERVED BY vx0616z (wechat)
 * Date: 11-14 07:48:00 
 */

const helper = require('./helper.js');
const dataHelper = require('./data_helper.js');
const cacheHelper = require('./cache_helper.js');
const constants = require('../comm/constants.js');
const contentCheckHelper = require('../helper/content_check_helper.js');
const pageHelper = require('../helper/page_helper.js');
const timeHelper = require('../helper/time_helper.js');
const setting = require('../setting/setting.js');

const CODE = {
	SUCC: 200,
	SVR: 500, //服务器错误  
	LOGIC: 1600, //逻辑错误 
	DATA: 1301, // 数据校验错误 
	HEADER: 1302, // header 校验错误  

	ADMIN_ERROR: 2401, //管理员错误
	WORK_ERROR: 2501 //陪练员错误
};

function callCloudSumbitAsync(route, params = {}, options) {
	if (!helper.isDefined(options)) options = {
		hint: false
	}
	if (!helper.isDefined(options.hint)) options.hint = false;
	return callCloud(route, params, options)
}

async function callCloudSumbit(route, params = {}, options = { title: '提交中...' }) {
	if (!helper.isDefined(options)) options = {
		title: '提交中..'
	}
	if (!helper.isDefined(options.title)) options.title = '提交中..';
	return await callCloud(route, params, options);
}

async function callCloudData(route, params = {}, options) {
	if (!helper.isDefined(options)) options = {
		title: '加载中..'
	}

	if (!helper.isDefined(options.title)) options.title = '加载中..';
	let result = await callCloud(route, params, options).catch(err => {
		return null;
	});

	if (result && helper.isDefined(result.data)) {
		result = result.data;
		if (Array.isArray(result)) {
			// 数组处理
		} else if (Object.keys(result).length == 0) {
			result = null; //对象处理
		}

	}
	return result;
}

function callCloud(route, params = {}, options) {

	let title = '加载中';
	let hint = true;

	// 标题
	if (helper.isDefined(options) && helper.isDefined(options.title))
		title = options.title;

	if (helper.isDefined(options) && helper.isDefined(options.hint))
		hint = options.hint;

	if (helper.isDefined(options) && helper.isDefined(options.doFail))
		doFail = options.doFail;

	if (hint) {
		if (title == 'bar')
			wx.showNavigationBarLoading();
		else
			wx.showLoading({
				title: title,
				mask: true
			})
	}

	let token = '';
	// 管理员token
	if (route.indexOf('admin/') > -1) {
		let admin = cacheHelper.get(constants.CACHE_ADMIN);
		if (admin && admin.token) token = admin.token;

	} else if (route.indexOf('work/') > -1) { 
		let work = cacheHelper.get(constants.CACHE_WORK);
		if (work && work.token) token = work.token;
	}
	else {
		//正常用户
		let user = cacheHelper.get(constants.CACHE_TOKEN);
		if (user && user.id) token = user.id;
	}

	return new Promise(function (resolve, reject) {

		let PID = pageHelper.getPID();

		wx.cloud.callFunction({
			name: 'mcloud',
			data: {
				route: route,
				token,
				PID,
				params
			},
			success: function (res) {
				if (res.result.code == CODE.LOGIC || res.result.code == CODE.DATA) {
					console.log(res)
					// 逻辑错误&数据校验错误 
					if (hint) {
						wx.showModal({
							title: '温馨提示',
							content: res.result.msg,
							showCancel: false
						});
					}

					reject(res.result);
					return;
				} else if (res.result.code == CODE.ADMIN_ERROR) {
					// 后台登录错误
					wx.reLaunch({
						url: pageHelper.fmtURLByPID('/pages/admin/index/login/admin_login'),
					});
					//reject(res.result);
					return;

				} else if (res.result.code == CODE.WORK_ERROR) {
					// 服务者登录错误
					wx.reLaunch({
						url: pageHelper.fmtURLByPID('/pages/work/index/login/work_login'),
					});
					//reject(res.result);
					return;
				}
				else if (res.result.code != CODE.SUCC) {
					if (hint) {
						wx.showModal({
							title: '温馨提示',
							content: '请刷新'
						});
					}
					reject(res.result);
					return;
				}

				resolve(res.result);
			},
			fail: function (err) {
				if (hint) {
					console.log(err)
					if (err && err.errMsg && err.errMsg.includes('-501000') && err.errMsg.includes('Environment not found')) {
						wx.showModal({
							title: '',
							content: '未找到云环境ID，请按手册检查前端配置文件setting.js的配置项【CLOUD_ID】或咨询作者微信vx0616z',
							showCancel: false
						});

					} else if (err && err.errMsg && err.errMsg.includes('-501000') && err.errMsg.includes('FunctionName')) {
						wx.showModal({
							title: '',
							content: '云函数未创建或者未上传，请参考手册或咨询作者微信vx0616z',
							showCancel: false
						});

					} else if (err && err.errMsg && err.errMsg.includes('-501000') && err.errMsg.includes('performed in the current function state')) {
						wx.showModal({
							title: '',
							content: '云函数正在上传中或者上传有误，请稍候',
							showCancel: false
						});
					} else
						wx.showModal({
							title: '',
							content: '网络故障，请稍后重试',
							showCancel: false
						});
				}
				reject(err.result);
				return;
			},
			complete: function (res) {
				if (hint) {
					if (title == 'bar')
						wx.hideNavigationBarLoading();
					else
						wx.hideLoading();
				}
				// complete
			}
		});
	});
}

async function dataList(that, listName, route, params, options, isReverse = false) {

	console.log('dataList begin');

	if (!helper.isDefined(that.data[listName]) || !that.data[listName]) {
		let data = {};
		data[listName] = {
			page: 1,
			size: 20,
			list: [],
			count: 0,
			total: 0,
			oldTotal: 0
		};
		that.setData(data);
	}

	//改为后台默认控制
	//if (!helper.isDefined(params.size))
	//	params.size = 20;

	if (!helper.isDefined(params.isTotal))
		params.isTotal = true;

	let page = params.page;
	let count = that.data[listName].count;
	if (page > 1 && page > count) {
		wx.showToast({
			duration: 500,
			icon: 'none',
			title: '没有更多数据了',
		});
		return;
	}

	for (let key in params) {
		if (!helper.isDefined(params[key]))
			delete params[key];
	}

	let oldTotal = 0;
	if (that.data[listName] && that.data[listName].total)
		oldTotal = that.data[listName].total;
	params.oldTotal = oldTotal;

	// 云函数调用 
	await callCloud(route, params, options).then(function (res) {
		console.log('cloud begin');

		let dataList = res.data;
		let tList = that.data[listName].list;

		if (dataList.page == 1) {
			tList = res.data.list;
		} else if (dataList.page > that.data[listName].page) {
			if (isReverse)
				tList = res.data.list.concat(tList);
			else
				tList = tList.concat(res.data.list);
		} else
			return;

		dataList.list = tList;
		let listData = {};
		listData[listName] = dataList;

		that.setData(listData);

		console.log('cloud END');
	}).catch(err => {
		console.log(err)
	});

	console.log('dataList END');

}

async function getTempFileURLOne(fileID) {
	if (!fileID) return '';

	let result = await wx.cloud.getTempFileURL({
		fileList: [fileID],
	})
	if (result && result.fileList && result.fileList[0] && result.fileList[0].tempFileURL)
		return result.fileList[0].tempFileURL;
	return '';
}

async function transTempPics(imgList, dir, id, prefix = '') {
	if (setting.IS_DEMO) return imgList; 

	if (prefix && !prefix.endsWith('_')) prefix += '_';
	if (!id) id = timeHelper.time('YMD');

	for (let i = 0; i < imgList.length; i++) {

		let filePath = imgList[i];
		let ext = filePath.match(/\.[^.]+?$/)[0];

		// 是否为临时文件
		if (filePath.includes('tmp') || filePath.includes('temp') || filePath.includes('wxfile')) {

			let rd = prefix + dataHelper.genRandomNum(1000000, 9999999);
			let cloudPath = id ? dir + id + '/' + rd + ext : dir + rd + ext;

			if (pageHelper.getPID())
			cloudPath = pageHelper.getPID() + '/' + cloudPath;


			await wx.cloud.uploadFile({
				cloudPath,
				filePath: filePath, // 文件路径
			}).then(res => {
				imgList[i] = res.fileID;
			}).catch(error => {
				// handle error TODO:剔除图片
				console.error(error);
			})
		}
	}

	return imgList;
}

async function transRichEditorTempPics(content, dir, id, route) {

	let imgList = [];
	for (let k = 0; k < content.length; k++) {
		if (content[k].type == 'img') {
			imgList.push(content[k].val);
		}
	}

	// 图片上传到云空间
	imgList = await transTempPics(imgList, dir, id, 'rich');

	// 更新图片地址
	let imgIdx = 0;
	for (let k = 0; k < content.length; k++) {
		if (content[k].type == 'img') {
			content[k].val = imgList[imgIdx];
			imgIdx++;
		}
	}

	// 更新本记录的图片信息
	let params = {
		id,
		content
	}

	try {
		await callCloudSumbit(route, params, { hint: false });
		return content;
	} catch (e) {
		console.error(e);
	}

	return [];
}

async function transCoverTempPics(imgList, dir, id, route) {
	// 图片上传到云空间
	imgList = await transTempPics(imgList, dir, id, 'cover');

	// 更新本记录的图片信息
	let params = {
		id,
		imgList: imgList
	}

	try {
		let res = await callCloudSumbit(route, params, { hint: false });
		return res.data.urls;
	} catch (err) {
		console.error(err);
	}
}

async function transFormsTempPics(forms, dir, id, route) {
	wx.showLoading({
		title: '提交中...',
		mask: true
	});

	let hasImageForms = [];
	for (let k = 0; k < forms.length; k++) {
		if (forms[k].type == 'image') {
			forms[k].val = await transTempPics(forms[k].val, dir, id, 'image');
			hasImageForms.push(forms[k]);
		}
		else if (forms[k].type == 'content') {
			let contentVal = forms[k].val;
			for (let j in contentVal) {
				if (contentVal[j].type == 'img') {
					let ret = await transTempPics([contentVal[j].val], dir, id, 'content');
					contentVal[j].val = ret[0];
				}
			}
			hasImageForms.push(forms[k]);
		}
	}

	if (hasImageForms.length == 0) return;

	// 如果没有需要上传的图片/富文本图片，直接隐藏loading并返回
	if (hasImageForms.length == 0) {
		wx.hideLoading();
		return;
	}

	let params = {
		id,
		hasImageForms
	}

	try {
		await callCloudSumbit(route, params, { hint: false });
	} catch (err) {
		console.error(err);
	}
	wx.hideLoading();
}

async function transTempPicOne(img, dir, id, isCheck = true) {

	if (isCheck) {
		wx.showLoading({
			title: '图片校验中',
			mask: true
		});
		let check = await contentCheckHelper.imgCheck(img);
		if (!check) {
			wx.hideLoading();
			return pageHelper.showModal('不合适的图片, 请重新上传', '温馨提示');
		}
		wx.hideLoading();
	}

	let imgList = [img];
	imgList = await transTempPics(imgList, dir, id);

	if (imgList.length == 0)
		return '';
	else {
		return imgList[0];
	}


}

// 默认头像配置
const DEFAULT_AVATAR = '/projects/bbs/images/no.jpg';

/**
 * 处理用户头像，将云存储fileID转换为临时访问URL
 * @param {Object} user 用户对象
 * @returns {Promise<Object>} 处理后的用户对象
 */
async function processUserAvatar(user) {
	try {
		console.log('processUserAvatar 开始处理:', user);
		if (user && user.USER_PIC && typeof user.USER_PIC === 'string' && user.USER_PIC.indexOf('cloud://') === 0) {
			console.log('检测到云存储头像:', user.USER_PIC);
			try {
				const res = await wx.cloud.getTempFileURL({ fileList: [user.USER_PIC] });
				console.log('获取临时URL结果:', res);
				
				// 检查返回结果
				if (res && res.fileList && Array.isArray(res.fileList) && res.fileList[0]) {
					const fileResult = res.fileList[0];
					console.log('文件处理结果:', fileResult);
					console.log('文件状态:', fileResult?.status);
					console.log('临时URL:', fileResult?.tempFileURL);
					
					// 检查文件处理结果
					if (fileResult.status === 0 && fileResult.tempFileURL) {
						// 成功获取临时URL
						user.USER_PIC = fileResult.tempFileURL;
						console.log('头像URL已更新为:', user.USER_PIC);
					} else {
						// 处理失败，记录错误信息
						console.error('获取临时URL失败:', fileResult);
						console.error('状态码:', fileResult?.status);
						console.error('错误信息:', fileResult?.errMsg);
						// 设置为默认头像
						user.USER_PIC = DEFAULT_AVATAR;
						console.log('已设置为默认头像:', user.USER_PIC);
					}
				} else {
					console.error('getTempFileURL返回结果格式异常:', res);
					user.USER_PIC = DEFAULT_AVATAR;
					console.log('已设置为默认头像:', user.USER_PIC);
				}
			} catch (error) {
				console.error('获取临时URL时发生错误:', error);
				user.USER_PIC = DEFAULT_AVATAR;
				console.log('已设置为默认头像:', user.USER_PIC);
			}
		} else {
			console.log('不是云存储头像或头像为空:', user?.USER_PIC);
		}
		return user;
	} catch (e) {
		console.error('处理用户头像失败:', e);
		return user;
	}
}

/**
 * 处理列表中的用户头像
 * @param {Array} list 列表数据
 * @param {string} userPath 用户对象在列表项中的路径，默认为'user'
 * @returns {Promise<Array>} 处理后的列表
 */
async function processUserAvatarsInList(list, userPath = 'user') {
	try {
		console.log('processUserAvatarsInList 开始处理列表:', list?.length, '项, userPath:', userPath);
		if (!Array.isArray(list)) return list;
		
		const cloudIds = [];
		const cloudIdx = [];
		
		// 收集所有云存储的用户头像
		for (let i = 0; i < list.length; i++) {
			const item = list[i];
			let user;
			
			// 处理不同的路径情况
			if (!userPath || userPath === '') {
				// 如果路径为空，直接使用item作为用户对象
				user = item;
			} else {
				// 否则按照路径查找用户对象
				user = userPath.split('.').reduce((obj, key) => obj && obj[key], item);
			}
			
			if (user && user.USER_PIC && typeof user.USER_PIC === 'string' && user.USER_PIC.indexOf('cloud://') === 0) {
				console.log(`第${i}项检测到云存储头像:`, user.USER_PIC);
				cloudIds.push(user.USER_PIC);
				cloudIdx.push(i);
			}
		}
		
		console.log('需要处理的云存储头像数量:', cloudIds.length);
		
		// 如果有云存储的头像，获取临时访问URL
		if (cloudIds.length > 0) {
			let res;
			try {
				res = await wx.cloud.getTempFileURL({ fileList: cloudIds });
				console.log('批量获取临时URL结果:', res);
			} catch (error) {
				console.error('获取临时URL时发生错误:', error);
				// 如果批量获取失败，尝试逐个获取
				console.log('尝试逐个获取临时URL...');
				for (let j = 0; j < cloudIdx.length; j++) {
					const idx = cloudIdx[j];
					const item = list[idx];
					let user;
					
					if (!userPath || userPath === '') {
						user = item;
					} else {
						user = userPath.split('.').reduce((obj, key) => obj && obj[key], item);
					}
					
					if (user && user.USER_PIC && user.USER_PIC.indexOf('cloud://') === 0) {
						try {
							const singleRes = await wx.cloud.getTempFileURL({ fileList: [user.USER_PIC] });
							console.log(`第${idx}项单独获取结果:`, singleRes);
							
							if (singleRes && singleRes.fileList && singleRes.fileList[0] && 
								singleRes.fileList[0].status === 0 && singleRes.fileList[0].tempFileURL) {
								user.USER_PIC = singleRes.fileList[0].tempFileURL;
								console.log(`第${idx}项头像URL已更新为:`, user.USER_PIC);
							} else {
								console.error(`第${idx}项单独获取失败:`, singleRes);
								user.USER_PIC = DEFAULT_AVATAR;
								console.log(`第${idx}项已设置为默认头像:`, user.USER_PIC);
							}
						} catch (singleError) {
							console.error(`第${idx}项单独获取时发生错误:`, singleError);
							user.USER_PIC = DEFAULT_AVATAR;
							console.log(`第${idx}项已设置为默认头像:`, user.USER_PIC);
						}
					}
				}
				return list;
			}
			
			// 检查返回结果并处理每个文件
			if (res && res.fileList && Array.isArray(res.fileList)) {
				console.log('fileList详细信息:', res.fileList);
				for (let j = 0; j < cloudIdx.length; j++) {
					const idx = cloudIdx[j];
					const item = list[idx];
					let user;
					
					// 处理不同的路径情况
					if (!userPath || userPath === '') {
						// 如果路径为空，直接使用item作为用户对象
						user = item;
					} else {
						// 否则按照路径查找用户对象
						user = userPath.split('.').reduce((obj, key) => obj && obj[key], item);
					}
					
					if (user) {
						const fileResult = res.fileList[j];
						console.log(`第${idx}项文件结果:`, fileResult);
						console.log(`第${idx}项文件状态:`, fileResult?.status);
						console.log(`第${idx}项临时URL:`, fileResult?.tempFileURL);
						
						// 检查文件处理结果
						if (fileResult && fileResult.status === 0 && fileResult.tempFileURL) {
							// 成功获取临时URL
							user.USER_PIC = fileResult.tempFileURL;
							console.log(`第${idx}项头像URL已更新为:`, user.USER_PIC);
						} else {
							// 处理失败，记录错误信息
							console.error(`第${idx}项获取临时URL失败:`, fileResult);
							console.error(`第${idx}项状态码:`, fileResult?.status);
							console.error(`第${idx}项错误信息:`, fileResult?.errMsg);
							// 设置为默认头像
							user.USER_PIC = DEFAULT_AVATAR;
							console.log(`第${idx}项已设置为默认头像:`, user.USER_PIC);
						}
					}
				}
			} else {
				console.error('getTempFileURL返回结果格式异常:', res);
			}
		}
		
		return list;
	} catch (e) {
		console.error('处理列表用户头像失败:', e);
		return list;
	}
}

module.exports = {
	CODE,
	dataList,
	callCloud,
	callCloudSumbit,
	callCloudData,
	callCloudSumbitAsync,
	transTempPics,
	transRichEditorTempPics,
	transCoverTempPics,
	transFormsTempPics,
	getTempFileURLOne,
	transTempPicOne,
	processUserAvatar,
	processUserAvatarsInList
}