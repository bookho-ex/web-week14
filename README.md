# web-week14 · 책호의 웹 연습장 (README 2차판)

## 1. 공개 주소

- GitHub Pages: https://<GitHub아이디>.github.io/web-week14/
- 방명록은 localhost에서 실행한다. (Pages 주소에는 `config.json`이 없어 방명록이 동작하지 않는 것이 정상이다.)

## 2. 실행 방법

1. 저장소를 내려받고 폴더에서 터미널을 연다.
2. `config.example.json`을 `config.json`으로 복사한다.
   ```powershell
   Copy-Item config.example.json config.json
   ```
3. `config.json`에서 `API_PUBLIC_KEY`(배부받은 공개 키)와 `BOOK_ID`(내가 정한 태그)를 채운다. 키 값은 이 저장소에 올리지 않는다. (`config.json`은 `.gitignore`로 제외했다.)
4. 정적 서버를 실행한다.
   ```powershell
   python -m http.server 8000
   ```
5. 브라우저에서 `http://localhost:8000/`을 연다.

## 3. 기능과 캡처

필수 기능 여섯 가지

1. 세 페이지(홈·내 정보·방명록)와 메뉴 이동, 375px 이하에서 접히는 메뉴
2. 홈 버튼: 인사 바꾸기, 다크 모드, 클릭 횟수
3. 방명록 글 저장: 저장 뒤 새 글 번호 표시
4. 목록 보기와 새로고침 뒤에도 같은 글 유지
5. 글 수정: 「수정 확인 · 글 번호」 표시
6. 글 삭제와 재조회: 같은 번호를 다시 GET해 `[]`를 확인하고 「삭제 확인 · 글 번호」 표시

캡처

![캡처 1: 다크 모드와 클릭 횟수 (Pages 주소)](screenshots/capture1-home.png)

![캡처 2: 저장한 글과 글 번호 (localhost)](screenshots/capture2-saved.png)

![캡처 3: 수정 뒤의 목록 또는 삭제 뒤 빈 목록](screenshots/capture3-edit-or-delete.png)

## 4. 코드 설명

**요청을 보내는 코드 (`guestbook.js` 위쪽)**
`config.json`을 `fetch`로 읽어 API 주소·공개 키·태그를 얻는다. `readList`는 `GET /rest/v1/guestbook?book_id=eq.태그&order=id.desc`, `createItem`은 `POST`, `updateItem`은 태그와 글 번호를 함께 넣은 `PATCH`, `deleteItem`은 `DELETE`를 보낸다. 모든 요청 헤더에 `apikey`를 넣고, 응답이 `ok`가 아니면 오류를 던진다.

**응답을 화면에 반영하는 코드 (`guestbook.js` 아래쪽)**
`showList`가 응답 배열로 `li`를 만들어 목록에 넣고(`textContent`만 사용) 글 개수와 빈 목록 문구를 바꾼다. 저장·수정·삭제 뒤에는 `refreshList`로 목록을 다시 불러온다. 수정은 응답 행의 `id`로, 삭제는 같은 번호를 다시 GET해 `[]`임을 확인한 뒤 `#notice`에 확인 문구를 보여 준다.

## 5. 해결한 문제

- 처음에는 `localStorage`에 저장했으나 서버 API(`fetch`)로 바꾸어 새로고침과 다른 화면에서도 같은 글이 보이게 했다.
- 대상이 없는 PATCH·DELETE도 성공 상태로 올 수 있어서, 수정은 응답 배열이 비었는지, 삭제는 같은 번호를 다시 조회해 `[]`인지 확인한 뒤 확인 문구를 띄운다.
- 알려진 제한: 공용 키를 쓰므로 태그는 접근 권한이 아니라 조회 필터일 뿐이다. 그래서 내 태그의 글만 다루고, 이름에는 별칭만 쓴다. Pages 주소에서는 `config.json`이 없어 방명록이 동작하지 않는다.
