using System.Text.Json.Serialization;

namespace HospitalSystem.Models
{
    public class User
    {
        public int Id { get; set; }
        public required string FullName { get; set; }
        public required string Email { get; set; }
        
        //Will store a hashed string here in Phase 2
        [JsonIgnore] 
        public required string PasswordHash { get; set; }
        
        // Roles: "Admin", "Doctor", "Patient"
        public required string Role { get; set; }
    }
}