# Fathom

Test USSD menus in the browser. Set your API endpoint, a phone number, and a service code. The first request opens the menu, then each reply is sent to your service.

## Request

Every turn is a `POST` with `Content-Type: application/x-www-form-urlencoded`.

The first request leaves `text` empty:

```sh
curl -X POST http://localhost:8088/ussd \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "sessionId=ATUid_123456" \
  -d "serviceCode=*384*123#" \
  -d "phoneNumber=254712345678" \
  -d "text="
```

A reply of `1`, then `2`, sends `text=1` and then `text=1*2`. `sessionId`, `serviceCode`, and `phoneNumber` stay the same for that session.

## Response

The body is `text/plain`. The first word is `CON` to keep the session open, or `END` to close it. The rest of the body is the menu the phone shows. A body with no keyword is treated as `END`.

## Develop

```sh
npm install
npm run dev
```

Open http://localhost:5173.

```sh
npm run lint
npm run build
```

## Docker

The image builds the site and serves it with nginx. Client routes fall back to `index.html`.

```sh
docker build -t fathom .
docker run --rm -p 3030:80 fathom
```

## Jenkins

`Jenkinsfile` checks out the latest `main`, lints, builds that image, checks `/` and `/emulator`, and replaces the running container. The container is published on `127.0.0.1:3030`. The agent needs Docker, curl, and git.

## Domain

Point an A record at the server, start the container, then:

```sh
sudo ./deploy/setup-nginx.sh example.com you@example.com
```

The script writes an nginx site that proxies the domain to `127.0.0.1:3030` and requests a Let's Encrypt certificate. Pass the domain and email on the command line.

## CORS

The page calls your API from the browser, so the API has to allow this site's origin. Setup can send the call through a public CORS proxy. That proxy receives the endpoint and each request body, so leave it off for any API that should stay private.

A deployed copy asks crawlers not to index it. `public/robots.txt` disallows all paths, and `index.html` sends `noindex`.

## License

MIT. The copyright notices in `LICENSE` stay with every copy.
