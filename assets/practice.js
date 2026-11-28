(function(){
'use strict';

const profile = 'https://gitee.com/sky_gcy/';
const projects = [
  {
    id: 'takeout',
    title: '外卖平台',
    area: 'Java 后端 · 菜品管理',
    focus: '业务校验与关联数据',
    summary: '用删除菜品演示两条后端约束：在售菜品和套餐关联菜品均不可删除。',
    tags: ['Spring Boot', 'MyBatis', 'MySQL'],
    repo: profile + 'gggggg-999_java_project_sky_take_out',
    source: profile + 'gggggg-999_java_project_sky_take_out/blob/f81c48b6b5c530a5848944fc0968069aff00ff9b/sky-server/src/main/java/com/sky/service/impl/DishServiceImpl.java',
    sourceLabel: 'DishServiceImpl.java',
    note: '操作在浏览器里模拟原项目的删除校验，菜品数据为示例。',
  },
  {
    id: 'news',
    title: '文章管理系统',
    area: '前后端 · 内容管理',
    focus: '分类筛选与状态图表',
    summary: '用文章分类和发布状态串起列表与统计。原仓库提供分类、分页查询及文章增删改接口。',
    tags: ['Spring Boot 3', 'MyBatis', 'MySQL'],
    repo: profile + 'news-management-system',
    source: profile + 'news-management-system/blob/3c1ac97043c70161e3322e53b20e93dbccff6e69/src/main/java/com/itstudy/controller/ArticleController.java',
    sourceLabel: 'ArticleController.java',
    note: '分类筛选参考原项目的列表接口。状态图表为本次作品集新增，使用示例文章。',
  },
  {
    id: 'mall',
    title: 'Vue 3 商城',
    area: '前端 · Vue 3',
    focus: 'SKU 选购与购物车',
    summary: '封装商品组件和请求层，处理规格选择、购物车数量与金额联动。',
    tags: ['Vue 3', 'Pinia', 'Axios', 'Element Plus'],
    repo: profile + 'vue3_-study',
    github: 'https://github.com/yang-cloud-0/Vue3_study',
    source: profile + 'vue3_-study/blob/6eb8773ca92c6427ec9abfeb511314679765b4b3/src/stores/cartStore.js',
    sourceLabel: 'cartStore.js',
    note: '购物车交互参考原项目的 Pinia store。商品与价格为示例。',
  },
];

const skus = [
  { id: 'white', label: '米白 · 350 mL', price: 39 },
  { id: 'green', label: '墨绿 · 500 mL', price: 59 },
];
const articles = [
  { title: 'Vue 组件封装记录', category: '前端', state: '已发布' },
  { title: '购物车交互复盘', category: '前端', state: '草稿' },
  { title: '分类列表交互', category: '前端', state: '已发布' },
  { title: 'MyBatis 分页查询', category: '后端', state: '已发布' },
  { title: '菜品删除校验', category: '后端', state: '已发布' },
];
const sampleDishes = [
  { name: '番茄牛腩', enabled: true, inSet: false },
  { name: '手工水饺', enabled: false, inSet: true },
  { name: '玉米浓汤', enabled: false, inSet: false },
];
const initialDishResult = '选择一项菜品，查看校验结果。';

Vue.createApp({
  data() {
    return {
      projects, skus, active: null,
      selectedSku: skus[0].id, quantities: {},
      articleCategory: '',
      dishes: sampleDishes.slice(), dishResult: initialDishResult,
    };
  },
  computed: {
    cart() {
      return this.skus
        .map(sku => ({ ...sku, quantity: this.quantities[sku.id] || 0 }))
        .filter(item => item.quantity > 0);
    },
    cartCount() {
      return this.cart.reduce((count, item) => count + item.quantity, 0);
    },
    cartTotal() {
      return this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
    },
    articleCategories() {
      return [...new Set(articles.map(article => article.category))];
    },
    filteredArticles() {
      return this.articleCategory
        ? articles.filter(article => article.category === this.articleCategory)
        : articles;
    },
    articleStats() {
      const total = this.filteredArticles.length;
      return ['已发布', '草稿'].map(label => {
        const count = this.filteredArticles.filter(article => article.state === label).length;
        return { label, count, width: total ? count / total * 100 : 0 };
      });
    },
  },
  methods: {
    open(project) {
      this.active = project;
      this.$nextTick(() => this.$refs.dialog.showModal());
    },
    changeQuantity(id, amount) {
      this.quantities[id] = Math.max(0, (this.quantities[id] || 0) + amount);
    },
    removeDish(dish) {
      if (dish.enabled) {
        this.dishResult = dish.name + '仍在售卖，删除被拦截。';
        return;
      }
      if (dish.inSet) {
        this.dishResult = dish.name + '已被套餐关联，删除被拦截。';
        return;
      }
      this.dishes = this.dishes.filter(item => item.name !== dish.name);
      this.dishResult = dish.name + '通过校验，示例菜品已移除。';
    },
    resetDishes() {
      this.dishes = sampleDishes.slice();
      this.dishResult = initialDishResult;
    },
  },
}).mount('#practice-showcase');
})();
