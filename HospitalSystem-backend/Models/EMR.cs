namespace HospitalSystem.Models
{
    public class EMR
    {
        public int Id { get; set; }
        public DateTime DateCreated { get; set; } = DateTime.Now;
        public required string Diagnosis { get; set; }
        public required string Prescription { get; set; }

        // Relationships
        public int PatientId { get; set; }
        public Patient? Patient { get; set; }

        public int DoctorId { get; set; }
        public Doctor? Doctor { get; set; }
    }
}