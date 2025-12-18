namespace HospitalSystem.Models
{
    public class Patient
    {
        public int Id { get; set; }
        public DateTime DateOfBirth { get; set; }

        // Foreign Key to User
        public int UserId { get; set; }
        public User? User { get; set; }

        // Navigation Properties
        public List<Appointment> Appointments { get; set; } = new List<Appointment>();
        public List<EMR> MedicalRecords { get; set; } = new List<EMR>();
    }
}