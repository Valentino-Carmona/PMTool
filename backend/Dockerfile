FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /workspace

COPY gradlew gradlew.bat build.gradle.kts settings.gradle.kts gradle.properties ./
COPY gradle ./gradle
COPY config ./config
COPY app/build.gradle.kts ./app/build.gradle.kts
COPY app/src ./app/src

RUN tr -d '\r' < gradlew > gradlew.lf && \
    mv gradlew.lf gradlew && \
    chmod +x gradlew && \
    ./gradlew :app:bootJar --no-daemon -x test && \
    java -Djarmode=tools -jar /workspace/app/build/libs/pmtool-backend.jar extract --destination /workspace/application

FROM eclipse-temurin:21-jre-alpine AS runtime

RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup && \
    mkdir -p /app && \
    chown appuser:appgroup /app

WORKDIR /app

COPY --from=build --chown=appuser:appgroup /workspace/application ./

USER 1001

# Training run para generar AppCDS (perfil postgres, sin conexión a BD)
RUN java \
  -XX:+UseSerialGC \
  -Xms96m \
  -Xmx320m \
  -XX:TieredStopAtLevel=1 \
  -XX:CICompilerCount=1 \
  -XX:ArchiveClassesAtExit=application.jsa \
  -Dspring.profiles.active=postgres \
  -Dspring.context.exit=onRefresh \
  -Dspring.flyway.enabled=false \
  -Dpmtool.seed.enabled=false \
  -Dspring.datasource.hikari.initialization-fail-timeout=-1 \
  -DDB_URL=jdbc:postgresql://localhost:5432/dummy \
  -DDB_USERNAME=dummy \
  -DDB_PASSWORD=dummy \
  -jar pmtool-backend.jar

ENV PORT=8080
EXPOSE ${PORT}

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --spider -q http://localhost:${PORT}/swagger-ui/index.html || exit 1

CMD ["java", "-XX:+UseSerialGC", "-Xms96m", "-Xmx320m", "-XX:TieredStopAtLevel=1", "-XX:CICompilerCount=1", "-XX:SharedArchiveFile=application.jsa", "-Djava.security.egd=file:/dev/./urandom", "-jar", "pmtool-backend.jar"]
