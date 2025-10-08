const pageHelper = require('../../../../../helper/page_helper.js');
const cloudHelper = require('../../../../../helper/cloud_helper.js');
const ProjectBiz = require('../../../biz/project_biz.js');

Page({
	/**
	 * 页面的初始数据
	 */
	data: {
		isLoad: false,
		query: '',
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: async function (options) {
		ProjectBiz.initPage(this);

		await this._loadDetail();
	},

	_loadDetail: async function () {
		let opts = {
			title: 'bar'
		}
		await cloudHelper.callCloudSumbit('home/list', {}, opts).then(res => {
			// 为分类添加随机颜色
			const colors = ['pink', 'blue', 'green', 'purple', 'orange', 'teal', 'indigo', 'rose'];
			
			if (res.data.cateList) {
				res.data.cateList.forEach((item, index) => {
					item.colorIndex = index % colors.length;
				});
			}
			
			console.log('原始用户列表数据:', res.data.userList);
			
			this.setData({
				isLoad: true,
				...res.data
			});

			// 处理用户头像
			this._processUserAvatars();
		})

	},

	/**
	 * 处理用户头像，将云存储fileID转换为临时访问URL
	 */
	async _processUserAvatars() {
		try {
			// 处理首页用户列表中的头像
			if (this.data.userList && Array.isArray(this.data.userList)) {
				console.log('首页用户列表数据:', this.data.userList);
				console.log('第一个用户数据:', this.data.userList[0]);
				
				const processedUserList = await cloudHelper.processUserAvatarsInList(this.data.userList, '');
				
				// 更新页面数据
				this.setData({
					userList: processedUserList
				});
				
				// 验证数据更新
				console.log('更新后的用户列表数据:', this.data.userList);
				console.log('更新后第一个用户头像:', this.data.userList[0]?.USER_PIC);
				
				// 强制刷新页面
				this.setData({
					forceRefresh: Date.now()
				});
			}
		} catch (e) {
			console.error('处理用户头像失败:', e);
		}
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



	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {

	},

	bindSearchConfirm: function (e) {
		ProjectBiz.bindSearchConfirm(this);
	},

	/**
	 * 图片加载错误处理
	 */
	onImageError: function (e) {
		const index = e.currentTarget.dataset.index;
		console.log(`第${index}个用户头像加载失败，设置为默认头像`);
		
		// 设置默认头像
		const userList = this.data.userList;
		if (userList && userList[index]) {
			userList[index].USER_PIC = '/projects/bbs/images/no.jpg';
			this.setData({
				userList: userList
			});
		}
	},
})