---
name: kivi-back
description: "백엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload --env-file .env
```

## 필수 규칙 (MUST)
---
name: kivi-back
description: "백엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload --env-file .env
```

## 필수 규칙 (MUST)

### 실행 전 확인

1. **MUST** `backend` 폴더, `main.py`, `requirements.txt`, `.env`가 모두 있는지 먼저 확인한다. 하나라도 없으면 즉시 중단하고 무엇이 없는지 알린다.
2. **MUST** `conda` 명령이 없으면(Anaconda/Miniconda 미설치 또는 PATH 문제) 실행하지 않고 설치·PATH 설정 방법을 안내한다.
3. **MUST** `conda init powershell`은 PowerShell 프로필을 수정하는 명령이므로, conda-hook 실행만으로 `conda activate`가 되면 다시 실행하지 않는다. 처음 한 번만 필요하며, 실행했다면 "PowerShell을 다시 열어야 할 수 있음"을 알린다.
4. **MUST** `conda activate venv` 전에 `conda env list`로 `venv` 환경이 있는지 확인한다. 없으면 임의로 `conda create`를 실행하지 말고, 만들지 여부와 Python 버전을 사용자에게 묻는다.
5. **MUST** 활성화 후 `python --version`과 `where python`으로 실제로 `venv` 환경의 Python이 쓰이는지 확인한다. 다른 Python이 잡히면 설치·실행을 멈추고 알린다.

### 설치

6. **MUST** `pip install`은 `requirements.txt`에 적힌 것만 설치한다. `pip uninstall`, `--upgrade`, `--force-reinstall`, `requirements.txt` 수정은 사용자가 직접 요청하지 않는 한 절대 실행하지 않는다.
7. **MUST** 패키지 설치가 실패하면(버전 충돌, 빌드 에러 등) 임의로 버전을 바꾸지 말고 실패한 패키지 이름과 원인, 해결 방법을 설명한 뒤 사용자 결정을 기다린다.

### 서버 실행

8. **MUST** 8080 포트가 이미 사용 중이면 다른 프로세스를 임의로 종료하지 않는다. `netstat -ano | findstr :8080`으로 어떤 프로세스인지 알려주고, 종료할지 다른 포트로 띄울지 사용자에게 묻는다.
9. **MUST** uvicorn은 `--reload`로 계속 실행되는 명령이므로 백그라운드로 실행하고, 뜬 뒤 `http://127.0.0.1:8080/docs`가 열리는지 확인한다.
10. **MUST** `.env` 파일의 내용(API 키, DB 비밀번호, AWS 키 등)을 화면에 출력하거나 보고 메시지에 넣지 않는다. 필요한 변수가 빠졌으면 변수 이름만 알린다.
11. **MUST** 실행 중 에러가 나면(ImportError, DB 연결 실패 등) 소스 코드를 임의로 수정하지 않는다. 에러 메시지 핵심 줄, 원인 추정, 해결 방법을 설명한 뒤 사용자 결정을 기다린다.

### 결과 보고 메시지 자동 생성

12. **MUST** 끝나면 결과 보고 메시지 `$message`를 보낸다. `$message`는 고정 문장이 아니라, 이번 실행에서 실제로 일어난 일(명령 출력)을 보고 Claude가 매번 새로 작성한다. 이전 보고나 아래 예시를 그대로 재사용하지 않는다.
13. **MUST** `$message`는 상황에 따라 아래 형식 중 하나를 고르고, 한국어로 짧게 쓴다.

**성공했을 때**

```
✅ 백엔드 서버 실행됨
- 환경: venv (Python 3.x.x)
- 패키지: 새로 설치 N개 / 이미 설치됨
- 주소: http://127.0.0.1:8080/docs
```

**중간에 멈췄을 때 (확인 필요)**

```
⏸️ <멈춘 단계>에서 멈춤
- 이유: <한 줄 원인>
- 선택지: <사용자가 고를 수 있는 방법 1~2개>
```

**실패했을 때**

```
❌ <실패한 단계> 실패
- 에러: <에러 메시지 핵심 한 줄>
- 원인 추정: <한 줄>
- 해결 방법: <한두 줄>
```

14. **MUST** `$message`에는 이번 실행에서 실제로 확인한 사실만 쓴다. 확인하지 않은 버전·개수·주소를 추측해서 채우지 않는다.