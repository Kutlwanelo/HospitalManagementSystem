using System.ComponentModel.DataAnnotations;

namespace HospitalSystem.DTOs
{
    public class EmrDto
    {
        [Required]
        public int PatientId { get; set; }

        [Required]
        public string Diagnosis { get; set; } = string.Empty;

        [Required]
        public string Prescription { get; set; } = string.Empty;
    }
}