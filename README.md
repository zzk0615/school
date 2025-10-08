# WeForum 多功能论坛小程序

## 项目简介

WeForum 是一个基于微信小程序云开发的多功能论坛平台，采用前后端分离架构，支持用户发帖、评论、点赞、收藏等完整的论坛功能，同时提供完善的后台管理系统。

## 技术栈

### 前端技术
- **框架**: 微信小程序原生开发
- **云开发**: 微信云开发 (CloudBase)
- **UI组件**: 自定义组件库
- **样式**: WXSS + 响应式设计

### 后端技术
- **云函数**: Node.js + wx-server-sdk
- **数据库**: 云数据库 (MongoDB)
- **存储**: 云存储
- **框架**: CCMiniCloud Framework 2.8.1

## 项目结构

```
WeForum-master/
├── miniprogram/                 # 小程序前端代码
│   ├── app.js                   # 小程序入口文件
│   ├── app.json                 # 小程序配置文件
│   ├── app.wxss                 # 全局样式文件
│   ├── projects/                # 业务项目目录
│   │   └── bbs/                 # 论坛业务模块
│   │       ├── pages/           # 页面文件
│   │       ├── images/          # 图片资源
│   │       ├── biz/             # 业务逻辑
│   │       └── public/          # 公共文件
│   ├── cmpts/                   # 自定义组件
│   │   ├── public/              # 公共组件
│   │   └── biz/                 # 业务组件
│   ├── comm/                    # 公共模块
│   ├── helper/                  # 工具类
│   ├── lib/                     # 第三方库
│   └── style/                   # 样式文件
├── cloudfunctions/              # 云函数目录
│   └── mcloud/                  # 云函数主目录
│       ├── index.js             # 云函数入口
│       ├── config/              # 配置文件
│       ├── framework/           # 框架核心
│       └── project/             # 业务项目
│           └── bbs/              # 论坛业务
│               ├── controller/  # 控制器
│               ├── model/       # 数据模型
│               ├── service/     # 业务服务
│               └── public/      # 公共文件
└── README.md                    # 项目说明文档
```

## 核心功能

### 用户功能
- **用户注册/登录**: 支持微信授权登录
- **个人中心**: 用户信息管理、个人主页
- **发帖功能**: 支持富文本编辑、图片上传
- **互动功能**: 点赞、收藏、评论、分享
- **浏览记录**: 用户浏览历史管理
- **搜索功能**: 全文搜索、分类筛选

### 管理功能
- **内容管理**: 帖子审核、编辑、删除
- **用户管理**: 用户信息查看、状态管理
- **分类管理**: 论坛栏目分类设置
- **数据统计**: 用户活跃度、内容统计
- **系统设置**: 轮播图、关于我们等配置

### 技术特性
- **响应式设计**: 适配不同屏幕尺寸
- **组件化开发**: 高度可复用的组件库
- **数据缓存**: 智能缓存机制提升性能
- **内容安全**: 图片文字内容审核
- **SEO优化**: 小程序码生成、分享优化

## 页面结构

### 主要页面
1. **首页** (`default/index`) - 论坛首页，展示热门帖子
2. **栏目页** (`product/cate1`) - 分类浏览帖子
3. **发帖页** (`product/add`) - 发布新帖子
4. **排行页** (`product/order`) - 热门排行
5. **个人中心** (`my/index`) - 用户个人页面

### 管理页面
1. **管理首页** (`admin/index/home`) - 后台管理首页
2. **用户管理** (`admin/user/list`) - 用户列表管理
3. **帖子管理** (`admin/product/list`) - 帖子内容管理
4. **分类管理** (`admin/cate1/list`) - 栏目分类管理
5. **系统设置** (`admin/setup/`) - 系统配置管理

## 组件库

### 公共组件
- **列表组件** (`comm_list_cmpt`) - 通用列表展示
- **模态框** (`modal_cmpt`) - 弹窗组件
- **选择器** (`picker_cmpt`) - 数据选择组件
- **海报生成** (`poster_cmpt`) - 分享海报生成
- **自定义导航** (`custom_nav_cmpt`) - 自定义导航栏
- **表单组件** (`form_*_cmpt`) - 表单相关组件

### 业务组件
- **详情组件** (`detail_cmpt`) - 内容详情展示
- **底部组件** (`foot_cmpt`) - 页面底部组件

## 云函数架构

### 框架特点
- **MVC架构**: Controller-Service-Model 分层设计
- **路由系统**: 统一的路由管理机制
- **数据验证**: 完善的数据校验体系
- **错误处理**: 统一的异常处理机制
- **日志系统**: 完整的操作日志记录

### 核心模块
1. **应用层** (`framework/core/application.js`) - 云函数主入口
2. **数据库层** (`framework/database/`) - 数据库操作封装
3. **工具层** (`framework/utils/`) - 通用工具函数
4. **业务层** (`project/bbs/`) - 论坛业务逻辑

## 数据库设计

### 主要数据表
- **用户表** (`user`) - 用户基本信息
- **帖子表** (`product`) - 论坛帖子内容
- **评论表** (`comment`) - 帖子评论
- **分类表** (`cate1/cate2`) - 论坛分类
- **管理员表** (`admin`) - 后台管理员

### 数据关系
- 用户 → 帖子 (一对多)
- 帖子 → 评论 (一对多)
- 分类 → 帖子 (一对多)
- 用户 → 收藏 (多对多)

## 配置说明

### 环境配置
```javascript
// miniprogram/setting/setting.js
module.exports = {
    CLOUD_ID: 'your-cloud-id',        // 云环境ID
    IS_DEMO: false,                   // 是否演示版
    MOBILE_CHECK: false,               // 手机号校验
    IMG_UPLOAD_SIZE: 20,              // 图片上传大小限制(MB)
    CACHE_IS_LIST: true,              // 列表缓存开关
    CACHE_LIST_TIME: 60 * 30,         // 缓存时间(秒)
}
```

### 云函数配置
```javascript
// cloudfunctions/mcloud/config/config.js
module.exports = {
    CLOUD_ID: 'your-cloud-id',        // 云环境ID
    COLLECTION_PRFIX: 'bx_',          // 数据库集合前缀
    IS_DEMO: false,                   // 演示模式
    TEST_MODE: false,                 // 测试模式
    ADMIN_LOGIN_EXPIRE: 86400,        // 管理员登录过期时间
}
```

## 部署说明

### 环境要求
- 微信开发者工具
- 微信小程序云开发环境
- Node.js 14+ (云函数开发)

### 部署步骤
1. **克隆项目**
   ```bash
   git clone [项目地址]
   cd WeForum-master
   ```

2. **配置云环境**
   - 在微信开发者工具中创建云开发环境
   - 修改 `miniprogram/setting/setting.js` 中的 `CLOUD_ID`
   - 修改 `cloudfunctions/mcloud/config/config.js` 中的配置

3. **上传云函数**
   - 在微信开发者工具中右键 `cloudfunctions/mcloud` 文件夹
   - 选择"上传并部署：云端安装依赖"

4. **编译小程序**
   - 在微信开发者工具中点击"编译"
   - 预览或上传小程序

## 开发指南

### 添加新页面
1. 在 `miniprogram/projects/bbs/pages/` 下创建页面文件
2. 在 `miniprogram/app.json` 中注册页面路径
3. 如需后台管理，在 `cloudfunctions/mcloud/project/bbs/` 下添加对应逻辑

### 添加新组件
1. 在 `miniprogram/cmpts/` 下创建组件文件
2. 在页面或组件的 `.json` 文件中注册组件
3. 在 `.wxml` 中使用组件

### 云函数开发
1. 在 `cloudfunctions/mcloud/project/bbs/controller/` 下创建控制器
2. 在 `cloudfunctions/mcloud/project/bbs/service/` 下创建服务层
3. 在 `cloudfunctions/mcloud/project/bbs/public/route.js` 中注册路由

## 注意事项

1. **云环境配置**: 确保云环境ID配置正确
2. **权限设置**: 云数据库需要设置合适的读写权限
3. **内容安全**: 生产环境建议开启内容安全检测
4. **性能优化**: 合理使用缓存机制，避免频繁请求
5. **数据备份**: 定期备份重要数据

## 版本信息

- **框架版本**: CCMiniCloud Framework 2.8.1
- **小程序基础库**: 3.8.11
- **云开发SDK**: wx-server-sdk ~2.6.2

## 联系方式

如有问题或建议，请联系开发者：
- 微信: vx0616z
- 项目地址: [GitHub链接]

## 许可证

本项目采用 ISC 许可证，详见 LICENSE 文件。

---

**注意**: 本项目仅供学习和研究使用，商业使用请确保遵守相关法律法规。
