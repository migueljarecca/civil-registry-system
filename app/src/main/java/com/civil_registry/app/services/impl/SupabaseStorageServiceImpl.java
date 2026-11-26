
package com.civil_registry.app.services.impl;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.civil_registry.app.exception.storage.StorageException;
import com.civil_registry.app.services.StorageService;

@Service
public class SupabaseStorageServiceImpl implements StorageService {

    private static final Logger logger =
            LoggerFactory.getLogger(SupabaseStorageServiceImpl.class);

    // Signed URL expiration time (1 hour)
    private static final int SIGNED_URL_EXPIRATION = 3600;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.service-key}")
    private String serviceKey;

    @Value("${supabase.bucket}")
    private String bucketName;

    private final RestTemplate restTemplate;

    public SupabaseStorageServiceImpl(RestTemplateBuilder builder) {
        // Configure HTTP connection and read timeouts
        this.restTemplate = builder
                .connectTimeout(java.time.Duration.ofSeconds(10))
                .readTimeout(java.time.Duration.ofSeconds(60))
                .build();
    }

    @Override
    public String uploadFile(MultipartFile file) throws IOException {

        // 1. Generate a unique PDF file name
        String fileName = UUID.randomUUID() + ".pdf";

        // 2. Build the Supabase upload endpoint
        String uploadUrl = supabaseUrl
                + "/storage/v1/object/"
                + bucketName + "/" + fileName;

        // 3. Configure request headers
        HttpHeaders headers = createHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);

        // 4. Prepare the PDF content and headers
        HttpEntity<byte[]> requestEntity =
                new HttpEntity<>(file.getBytes(), headers);

        // 5. Upload the PDF to Supabase
        try {
            restTemplate.exchange(
                    uploadUrl,
                    HttpMethod.POST,
                    requestEntity,
                    String.class
            );

            logger.info("PDF uploaded successfully: {}", fileName);

            // 6. Return the stored file name
            return fileName;

        } catch (RestClientResponseException e) {
            logger.error("Supabase upload failed: {}", e.getResponseBodyAsString());
            throw new StorageException("Error uploading the PDF to Supabase", e);

        } catch (Exception e) {
            logger.error("Error uploading PDF to Supabase", e);
            throw new StorageException("The PDF could not be uploaded to Supabase.", e);
        }
    }

    @Override
    public void deleteFile(String filePath) {

        // 1. Skip deletion if the file path is empty
        if (filePath == null || filePath.isBlank()) {
            return;
        }

        // 2. Build the Supabase deletion endpoint
        String deleteUrl = supabaseUrl
                + "/storage/v1/object/"
                + bucketName;

        // 3. Configure request headers
        HttpHeaders headers = createHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // 4. Specify the file to delete
        Map<String, List<String>> body = Map.of(
                "prefixes", List.of(filePath)
        );

        HttpEntity<Map<String, List<String>>> requestEntity =
                new HttpEntity<>(body, headers);

        try {
            // 5. Delete the PDF from Supabase
            restTemplate.exchange(
                    deleteUrl,
                    HttpMethod.DELETE,
                    requestEntity,
                    String.class
            );

            logger.info("PDF deleted successfully: {}", filePath);

        } catch (Exception e) {
            logger.error("Could not delete PDF: {}", filePath, e);
            throw new StorageException("The PDF could not be deleted from Supabase", e);
        }
    }

    @Override
    public String generateSignedUrl(String filePath) {

        // 1. Build the signed URL endpoint
        String signedUrlEndpoint = supabaseUrl
                + "/storage/v1/object/sign/"
                + bucketName + "/" + filePath;

        // 2. Configure request headers
        HttpHeaders headers = createHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // 3. Set the signed URL expiration time
        Map<String, Integer> body = Map.of(
                "expiresIn", SIGNED_URL_EXPIRATION
        );

        HttpEntity<Map<String, Integer>> requestEntity =
                new HttpEntity<>(body, headers);

        try {
             // 4. Request a signed URL from Supabase
            ResponseEntity<Map<String, String>> response = restTemplate.exchange(
                    signedUrlEndpoint,
                    HttpMethod.POST,
                    requestEntity,
                    new ParameterizedTypeReference<Map<String, String>>() {}
            );

            // 5. Extract the signed URL from the response
            String signedUrl = response.getBody().get("signedURL");

            // 6. Build and return the complete URL
            return supabaseUrl
                    + "/storage/v1"
                    + signedUrl;

        } catch (Exception e) {
            logger.error("Could not generate signed URL for: {}", filePath, e);
            throw new StorageException("The PDF link could not be generated.", e);
        }
    }

    private HttpHeaders createHeaders() {

        // 1. Create HTTP headers
        HttpHeaders headers = new HttpHeaders();

        // 2. Add Supabase authentication credentials
        headers.setBearerAuth(serviceKey);
        headers.set("apikey", serviceKey);

        return headers;
    }
}
