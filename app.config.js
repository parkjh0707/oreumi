// 앱 이름, 아이콘 등 기본 설정
module.exports = {
  expo: {
    name: '오름이',
    slug: 'oreumi',
    version: '0.1.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    ios: { supportsTablet: false },
    android: { adaptiveIcon: { backgroundColor: '#FF7A00', foregroundImage: './assets/android-icon-foreground.png' } },
    web: { favicon: './assets/favicon.png', bundler: 'metro', output: 'single' },
    // GitHub Pages 주소(/저장소이름)는 배포할 때 자동으로 들어갑니다.
    experiments: { baseUrl: process.env.PAGES_BASE || '' },
  },
};
