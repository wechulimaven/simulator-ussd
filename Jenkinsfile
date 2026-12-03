// Needs a Linux agent with Docker, curl, and git.
// Each build checks out the latest main, then builds that tree.
// A successful build replaces the running container on port 3030.

pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    parameters {
        string(name: 'DEPLOY_PORT', defaultValue: '3030', description: 'Host port for the site')
    }

    environment {
        IMAGE_NAME = 'fathom'
        CONTAINER_NAME = 'fathom'
    }

    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                git branch: 'main',
                    url: 'https://github.com/wechulimaven/simulator-ussd.git'
            }
        }

        stage('Prepare') {
            steps {
                script {
                    env.IMAGE_TAG = sh(
                        script: 'git rev-parse --short=12 HEAD',
                        returnStdout: true
                    ).trim()
                    def port = params.DEPLOY_PORT?.toString()?.trim()
                    env.DEPLOY_PORT = (port ==~ /^[0-9]+$/) ? port : '3030'
                }
                echo "Building ${IMAGE_NAME}:${IMAGE_TAG} on port ${DEPLOY_PORT}"
            }
        }

        stage('Lint') {
            steps {
                sh '''
                    set -eu
                    docker run --rm \
                        -v "$PWD":/app \
                        -w /app \
                        node:22-alpine \
                        sh -c "npm ci && npm run lint"
                '''
            }
            post {
                always {
                    sh 'docker run --rm -v "$PWD":/app -w /app node:22-alpine rm -rf node_modules || true'
                }
            }
        }

        stage('Build image') {
            steps {
                sh '''
                    set -eu
                    docker build \
                        -t "${IMAGE_NAME}:${IMAGE_TAG}" \
                        -t "${IMAGE_NAME}:latest" \
                        .
                '''
            }
        }

        stage('Smoke test') {
            environment {
                SMOKE_NAME = "fathom-smoke-${BUILD_NUMBER}"
            }
            steps {
                sh '''
                    set -eu
                    docker rm -f "${SMOKE_NAME}" >/dev/null 2>&1 || true
                    docker run -d --name "${SMOKE_NAME}" -p 127.0.0.1::80 "${IMAGE_NAME}:${IMAGE_TAG}"
                    port="$(docker port "${SMOKE_NAME}" 80/tcp | awk -F: 'END { print $NF }')"
                    ok=0
                    for _ in 1 2 3 4 5 6 7 8 9 10; do
                        if curl -fsS "http://127.0.0.1:${port}/" | grep -q 'id="root"' \
                            && curl -fsS -o /dev/null "http://127.0.0.1:${port}/emulator"; then
                            ok=1
                            break
                        fi
                        sleep 1
                    done
                    test "$ok" = 1
                '''
            }
            post {
                always {
                    sh 'docker rm -f "fathom-smoke-${BUILD_NUMBER}" >/dev/null 2>&1 || true'
                }
            }
        }

        stage('Deploy') {
            when {
                anyOf {
                    branch 'main'
                    branch 'master'
                    expression { return env.BRANCH_NAME == null }
                }
            }
            steps {
                sh '''
                    set -eu
                    docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
                    docker run -d \
                        --name "${CONTAINER_NAME}" \
                        --restart unless-stopped \
                        -p "127.0.0.1:${DEPLOY_PORT:-3030}:80" \
                        "${IMAGE_NAME}:${IMAGE_TAG}"
                '''
            }
        }
    }

    post {
        success {
            script {
                def deployed = env.BRANCH_NAME == null || env.BRANCH_NAME in ['main', 'master']
                if (deployed) {
                    echo "Serving ${IMAGE_NAME}:${IMAGE_TAG} on port ${env.DEPLOY_PORT}"
                } else {
                    echo "Built and checked ${IMAGE_NAME}:${IMAGE_TAG}"
                }
            }
        }
    }
}
