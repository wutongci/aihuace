import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-indigo-600">AI画册</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/login"
                className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium"
              >
                注册
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main>
        {/* Hero 部分 */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <h2 className="text-5xl font-extrabold text-gray-900 sm:text-6xl">
              智能文档转画册
            </h2>
            <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
              使用AI技术，将您的Word、PDF文档快速转换为精美画册。
              支持智能排版、内容优化、一键分享。
            </p>
            <div className="mt-10 flex justify-center space-x-4">
              <Link
                href="/register"
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition duration-200"
              >
                免费开始
              </Link>
              <Link
                href="#features"
                className="bg-white text-indigo-600 px-8 py-3 rounded-lg text-lg font-semibold border-2 border-indigo-600 hover:bg-indigo-50 transition duration-200"
              >
                了解更多
              </Link>
            </div>
          </div>
        </div>

        {/* 功能介绍 */}
        <div id="features" className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-900">核心功能</h3>
              <p className="mt-4 text-lg text-gray-600">
                强大的AI功能，让画册制作更简单
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* 功能卡片 1 */}
              <div className="text-center">
                <div className="flex justify-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-100">
                    <svg className="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <h4 className="mt-4 text-xl font-semibold text-gray-900">文档转换</h4>
                <p className="mt-2 text-gray-600">
                  支持Word、PDF等格式，一键转换为精美画册
                </p>
              </div>

              {/* 功能卡片 2 */}
              <div className="text-center">
                <div className="flex justify-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-100">
                    <svg className="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                </div>
                <h4 className="mt-4 text-xl font-semibold text-gray-900">AI增强</h4>
                <p className="mt-2 text-gray-600">
                  智能优化内容、自动排版、图片处理
                </p>
              </div>

              {/* 功能卡片 3 */}
              <div className="text-center">
                <div className="flex justify-center">
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-indigo-100">
                    <svg className="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.024A9.663 9.663 0 0121 12c0-1.023-.159-2.006-.456-2.928M7.684 14.658a3 3 0 01-.316-1.316c0-.482.114-.938.316-1.342M7.684 14.658c-.202.404-.316.86-.316 1.342 0 1.498 1.21 2.707 2.707 2.707a2.701 2.701 0 002.391-1.423" />
                    </svg>
                  </div>
                </div>
                <h4 className="mt-4 text-xl font-semibold text-gray-900">轻松分享</h4>
                <p className="mt-2 text-gray-600">
                  生成分享链接，支持密码保护和访问控制
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 价格方案 */}
        <div className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-900">选择您的方案</h3>
              <p className="mt-4 text-lg text-gray-600">
                灵活的定价，满足不同需求
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* 免费版 */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h4 className="text-2xl font-bold text-gray-900">免费版</h4>
                <p className="mt-2 text-gray-600">适合个人用户</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold">¥0</span>
                  <span className="text-gray-600">/月</span>
                </div>
                <ul className="mt-8 space-y-3">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    3个画册
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    10次文档转换
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    基础AI功能
                  </li>
                </ul>
                <button className="mt-8 w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
                  当前方案
                </button>
              </div>

              {/* 专业版 */}
              <div className="bg-indigo-600 rounded-lg shadow-lg p-8 text-white relative">
                <div className="absolute top-0 right-0 bg-yellow-400 text-gray-900 px-3 py-1 rounded-bl-lg rounded-tr-lg text-sm font-semibold">
                  推荐
                </div>
                <h4 className="text-2xl font-bold">专业版</h4>
                <p className="mt-2">适合专业用户</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold">¥99</span>
                  <span>/月</span>
                </div>
                <ul className="mt-8 space-y-3">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-white mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    100个画册
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-white mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    无限文档转换
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-white mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    高级AI功能
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-white mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    优先支持
                  </li>
                </ul>
                <button className="mt-8 w-full bg-white text-indigo-600 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
                  升级到专业版
                </button>
              </div>

              {/* 企业版 */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h4 className="text-2xl font-bold text-gray-900">企业版</h4>
                <p className="mt-2 text-gray-600">适合团队协作</p>
                <div className="mt-6">
                  <span className="text-4xl font-bold">¥499</span>
                  <span className="text-gray-600">/月</span>
                </div>
                <ul className="mt-8 space-y-3">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    无限画册
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    团队协作
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    API访问
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    专属客服
                  </li>
                </ul>
                <button className="mt-8 w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                  联系销售
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h5 className="text-lg font-semibold mb-4">AI画册</h5>
              <p className="text-gray-400">
                智能文档转画册平台
              </p>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4">产品</h5>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">功能介绍</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">价格方案</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">模板库</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4">支持</h5>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">帮助中心</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">API文档</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">联系我们</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-lg font-semibold mb-4">关于</h5>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">公司介绍</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">隐私政策</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">服务条款</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>&copy; 2024 AI画册系统. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}