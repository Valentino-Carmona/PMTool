FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /workspace

COPY gradlew gradlew.bat build.gradle.kts settings.gradle.kts gradle.properties ./
COPY gradle ./gradle
COPY config ./config
COPY app/build.gradle.kts ./app/build.gradle.kts
COPY app/src ./app/src

RUN chmod +x gradlew && ./gradlew :app:bootJar --no-daemon -x test

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

COPY --from=build /workspace/app/build/libs/pmtool-backend.jar ./pmtool-backend.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/pmtool-backend.jar"]
