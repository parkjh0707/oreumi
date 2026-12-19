# 오름이 시연 앱

제주 원도심 시장 공유카트 "오름이"의 시연용 앱입니다. Expo(React Native)로 만들어서 같은 코드로 웹, Android, iOS를 만들 수 있습니다.
대여, 결제, 위치, 적립, 영수증 인식은 모두 시연용으로 흉내 낸 것입니다.

## 웹 링크 만들기 (설치할 것 없음)

1. GitHub에서 새 저장소를 만듭니다. 이름 예: `oreumi`, 공개(Public).
2. `Settings` → `Pages` → `Source`를 **GitHub Actions**로 바꿉니다.
3. `Add file` → `Upload files`에 이 폴더 **안의 파일과 폴더 전부**를 끌어다 놓고 `Commit changes`를 누릅니다.
   `.github` 폴더도 꼭 들어가야 합니다. Mac에서 안 보이면 `Cmd + Shift + .`을 누르세요.
4. `Actions` 탭에서 초록색 체크가 뜨면 `https://내아이디.github.io/저장소이름/`으로 열립니다.

## 자주 고칠 곳

| 바꿀 것 | 파일 |
|---|---|
| 요금, 적립, 택배비, 거점, 영수증 예시 | `src/config.js` |
| 화면 문구와 흐름 | `App.js` |
| 색, 버튼, 아이콘 | `src/ui.js` |
| 지도 | `src/CourseMap.js` |

GitHub에서 파일을 열고 연필 아이콘으로 고친 뒤 저장하면 웹 링크도 자동으로 바뀝니다.

## 내 휴대폰에서 앱으로 보기 (나중에)

1. PC에 Node.js LTS, 휴대폰에 Expo Go를 설치합니다.
2. 이 폴더에서 `npm install`을 한 번 실행합니다.
3. `npx expo start`를 실행하고 나오는 QR을 휴대폰으로 찍습니다.
