package com.inventory.dto;

import com.inventory.entity.Supplier;
import java.time.LocalDateTime;

public class SupplierResponse {

    private Long id;
    private String supplierName;
    private String contactPerson;
    private String email;
    private String phone;
    private String address;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean archived;

    public static SupplierResponse from(Supplier s) {
        SupplierResponse r = new SupplierResponse();
        r.id = s.getId();
        r.supplierName = s.getSupplierName();
        r.contactPerson = s.getContactPerson();
        r.email = s.getEmail();
        r.phone = s.getPhone();
        r.address = s.getAddress();
        r.createdAt = s.getCreatedAt();
        r.updatedAt = s.getUpdatedAt();
        r.archived = s.getArchived();
        return r;
    }

    public Long getId() { return id; }
    public String getSupplierName() { return supplierName; }
    public String getContactPerson() { return contactPerson; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getAddress() { return address; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public Boolean getArchived() { return archived; }
}
