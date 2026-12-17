# web-week14 · 책호의 웹 연습장

## 1. 공개 주소

- GitHub Pages: [https://bookho-ex.github.io/guestbook_final/](https://bookho-ex.github.io/guestbook_final/)
- 방명록은 localhost에서 실행한다. (Pages 주소에는 `config.json`이 없어 방명록이 동작하지 않는 것이 정상이다.)

## 2. 실행 방법

1. 저장소를 내려받고 그 폴더에서 터미널을 연다.
2. `config.example.json`을 `config.json`으로 복사한다.
   ```powershell
   Copy-Item config.example.json config.json
   ```
3. `config.json`을 열어 `API_PUBLIC_KEY`에 수업에서 배부받은 공개 키를, `BOOK_ID`에 내가 정한 태그를 넣는다. 키 값은 이 저장소에 올리지 않는다. (`config.json`은 `.gitignore`로 제외했다.)
4. 정적 서버를 실행한다. (Node.js가 설치되어 있어야 한다. 처음 실행할 때 설치 확인을 물으면 `y`를 입력한다.)
   ```powershell
   npx serve . -l 8000
   ```
5. 서버를 켜 둔 채로 브라우저에서 `http://localhost:8000/guestbook.html`을 연다. 서버를 끄려면 터미널에서 `Ctrl+C`를 누른다.

## 3. 기능과 캡처

필수 기능 여섯 가지

1. 세 페이지(홈·내 정보·방명록)와 메뉴 이동, 폭 375px 이하에서 접히는 메뉴
2. 홈 버튼: 인사 바꾸기, 다크 모드, 클릭 횟수
3. 글 저장: 저장한 뒤 서버가 정한 새 글 번호 표시
4. 목록 보기: 새로고침해도 같은 글이 유지됨
5. 글 수정: 수정 뒤 「수정 확인 · 글 번호」 표시
6. 글 삭제와 재조회: 같은 번호를 다시 조회해 `[]`를 확인하고 「삭제 확인 · 글 번호」 표시

캡처 1: 다크 모드를 켜고 클릭 횟수가 오른 홈 화면 (Pages 주소)

![캡처 1: 다크 모드와 클릭 횟수](screenshots/capture1-home.png)

캡처 2: 방명록에 저장한 글과 글 번호 (localhost)

![캡처 2: 저장한 글과 글 번호](screenshots/capture2-saved.png)

캡처 3: 같은 번호를 수정한 뒤의 목록 (또는 삭제 뒤 재조회한 빈 목록 `[]`)

![캡처 3: 수정 뒤 목록 또는 삭제 뒤 빈 목록](screenshots/capture3-edit-or-delete.png)

## 4. 코드 설명

**요청을 보내는 코드 (`guestbook.js` 위쪽)**

`loadConfig`가 `config.json`을 `fetch`로 읽어 API 주소, 공개 키, 태그를 얻는다. 이후 요청마다 `apikey` 헤더에 공개 키를 넣는다. 목록은 `readList`가 `GET /rest/v1/guestbook?book_id=eq.태그&order=id.desc`로, 저장은 `createItem`이 `POST`로, 수정은 `updateItem`이 태그와 글 번호를 함께 넣은 `PATCH`로, 삭제는 `deleteItem`이 같은 조건의 `DELETE`로 보낸다. 응답 상태가 `ok`가 아니면 오류를 던져 화면에 실패 메시지를 보여 준다.

**응답을 화면에 반영하는 코드 (`guestbook.js` 아래쪽)**

`showList`가 응답 배열의 글마다 `li`를 만들어 목록에 넣고(`textContent`만 사용), 글 개수와 빈 목록 문구를 바꾼다. 저장·수정·삭제가 끝나면 `refreshList`로 목록을 다시 불러온다. 저장은 응답의 `id`를 「저장 완료 · 새 글 번호」로, 수정은 응답 행의 `id`를 「수정 확인 · 글 번호」로 `#notice`에 보여 준다. 삭제는 같은 번호를 다시 GET해 `[]`가 오면 「삭제 확인 · 글 번호」를 보여 준다.

## 5. 해결한 문제

- 처음에는 `localStorage`에 글을 저장했으나 서버 API(`fetch`)로 바꾸어, 새로고침해도 글이 남고 서버가 새 글 번호를 정해 주게 했다.
- 대상이 없는 수정·삭제도 성공 상태로 응답될 수 있어서, 수정은 응답 배열이 비었는지 확인하고 삭제는 같은 번호를 다시 조회해 `[]`인지 확인한 뒤에 확인 문구를 보여 준다.
- 알려진 제한: 공용 키를 쓰므로 태그는 접근 권한이 아니라 조회 필터일 뿐이다. 그래서 내 태그의 글만 다루고 이름에는 별칭만 쓴다. Pages 주소에서는 `config.json`이 없어 방명록이 동작하지 않는다.
