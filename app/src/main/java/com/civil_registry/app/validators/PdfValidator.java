
package com.civil_registry.app.validators;

import java.io.IOException;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.civil_registry.app.exception.storage.StorageException;

@Component
public class PdfValidator {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    public void validate(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new StorageException("El archivo PDF no puede estar vacío");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new StorageException("El PDF no puede superar los 10 MB");
        }

        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new StorageException("El archivo debe ser un PDF");
        }

        try {
            byte[] content = file.getBytes();

            if (content.length < 5
                    || content[0] != '%'
                    || content[1] != 'P'
                    || content[2] != 'D'
                    || content[3] != 'F'
                    || content[4] != '-') {

                throw new StorageException("El archivo no tiene una estructura PDF válida");
            }

        } catch (IOException e) {
            throw new StorageException("No se pudo leer el archivo PDF", e);
        }
    }
}
