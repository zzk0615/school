
const pageHelper = require('../../../../../helper/page_helper.js');
const ProjectBiz = require('../../../biz/project_biz.js');
const CateBiz = require('../../../biz/cate_biz.js')


Page({
	data: {
		isLoad: false,

		query: ''
	},

	onLoad: async function (options) {
		ProjectBiz.initPage(this);

		this._loadDetail();

	},

	_loadDetail: async function (e) {
		let cateList = await CateBiz.getAllCateOptions(); 
		
		// 调试：打印分类数据
		console.log('分类数据:', cateList);
		cateList.forEach((item, index) => {
			console.log(`分类${index}:`, item.label, 'obj:', item.obj);
			// 检查是否有描述字段
			if (item.obj && item.obj.desc) {
				console.log(`分类${index}描述:`, item.obj.desc);
			} else {
				console.log(`分类${index}没有描述字段或描述为空`);
			}
		});
		
		// 为每个分类添加随机颜色
		const colors = ['pink', 'blue', 'green', 'purple', 'orange', 'teal', 'indigo', 'rose'];
		
		cateList.forEach((item, index) => {
			item.colorIndex = index % colors.length;
		});
		
		this.setData({
			isLoad: true,
			cateList
		});
	},

	/**
	 * 生命周期函数--监听页面初次渲染完成
	 */
	onReady: function () { },

	/**
	 * 生命周期函数--监听页面显示
	 */
	onShow: async function () {
	},

	onPullDownRefresh: async function () {
		await this._loadDetail();
		wx.stopPullDownRefresh();
	},

	/**
	 * 生命周期函数--监听页面隐藏
	 */
	onHide: function () {

	},

	/**
	 * 生命周期函数--监听页面卸载
	 */
	onUnload: function () {

	},

	url: async function (e) {
		pageHelper.url(e, this);
	},



	bindSearchConfirm: function (e) {
		ProjectBiz.bindSearchConfirm(this);
	},

	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {

	},

})