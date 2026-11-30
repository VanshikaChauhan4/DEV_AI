package com.devai.secretshield.api;
import com.devai.DevAiApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
@SpringBootTest(classes = DevAiApplication.class)
@AutoConfigureMockMvc
@TestPropertySource(properties = {"devmind.ai.enabled=false", "spring.datasource.url=jdbc:h2:mem:secret-rate-limit;DB_CLOSE_DELAY=-1"})
class SecretScanRateLimitApiTest {
 @Autowired private MockMvc mvc;
 @Test void thirtyFirstScanFromSameClientIsRateLimited() throws Exception {
  for (int i=0;i<30;i++) mvc.perform(post("/api/tools/secrets").remoteAddress("198.51.100.99").contentType(MediaType.APPLICATION_JSON).content("{\"input\":\"password=YOUR_PASSWORD_HERE\"}")).andExpect(status().isOk());
  mvc.perform(post("/api/tools/secrets").remoteAddress("198.51.100.99").contentType(MediaType.APPLICATION_JSON).content("{\"input\":\"password=YOUR_PASSWORD_HERE\"}")).andExpect(status().isTooManyRequests());
 }
}