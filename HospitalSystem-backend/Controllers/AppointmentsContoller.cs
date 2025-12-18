using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using HospitalSystem.Data;
using HospitalSystem.Models;
using HospitalSystem.DTOs;

namespace HospitalSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly HospitalDbContext _context;

        public AppointmentsController(HospitalDbContext context)
        {
            _context = context;
        }

        // GET: api/Appointments/my-appointments
        [HttpGet("my-appointments")]
        [Authorize]
        public async Task<IActionResult> GetMyAppointments()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (string.IsNullOrEmpty(userIdString)) return Unauthorized();
            var userId = int.Parse(userIdString);

            // 1. ADMIN LOGIC
            if (role == "Admin")
            {
                var appointments = await _context.Appointments
                    .Include(a => a.Doctor).ThenInclude(d => d.User)
                    .Include(a => a.Patient).ThenInclude(p => p.User)
                    .Select(a => new 
                    {
                        Id = a.Id,
                        AppointmentDate = a.AppointmentDate,
                        Status = a.Status,
                        DoctorName = a.Doctor.User.FullName,
                        PatientName = a.Patient.User.FullName
                    })
                    .ToListAsync();
                return Ok(appointments);
            }

            // 2. PATIENT LOGIC
            if (role == "Patient")
            {
                var appointments = await _context.Appointments
                    .Include(a => a.Doctor).ThenInclude(d => d.User)
                    .Include(a => a.Patient).ThenInclude(p => p.User)
                    .Where(a => a.Patient.UserId == userId)
                    .Select(a => new 
                    {
                        Id = a.Id,
                        AppointmentDate = a.AppointmentDate,
                        Status = a.Status,
                        DoctorName = a.Doctor.User.FullName,
                        PatientName = a.Patient.User.FullName
                    })
                    .ToListAsync();
                return Ok(appointments);
            }

            // 3. DOCTOR LOGIC
            if (role == "Doctor")
            {
                var appointments = await _context.Appointments
                    .Include(a => a.Doctor).ThenInclude(d => d.User)
                    .Include(a => a.Patient).ThenInclude(p => p.User)
                    .Where(a => a.Doctor.UserId == userId)
                    .Select(a => new 
                    {
                        Id = a.Id,
                        AppointmentDate = a.AppointmentDate,
                        Status = a.Status,
                        DoctorName = a.Doctor.User.FullName,
                        PatientName = a.Patient.User.FullName
                    })
                    .ToListAsync();
                return Ok(appointments);
            }

            return BadRequest("Role not recognized.");
        }

        // POST: api/Appointments/book
       // POST: api/Appointments/book
        [HttpPost("book")]
        [Authorize(Roles = "Patient")]
        public async Task<IActionResult> BookAppointment(AppointmentDto request)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userId = int.Parse(userIdString);

            // 1. Get Patient Profile
            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null) return BadRequest("Patient profile not found.");

            // 2. Validate Doctor Exists
            var doctorExists = await _context.Doctors.AnyAsync(d => d.Id == request.DoctorId);
            if (!doctorExists) return BadRequest($"Doctor with ID {request.DoctorId} does not exist.");

            // *** 3. THE NEW CONFLICT CHECK ***
            // "Check if this Doctor has an appointment at this Date/Time that is NOT Cancelled"
            bool isBusy = await _context.Appointments.AnyAsync(a => 
                a.DoctorId == request.DoctorId && 
                a.AppointmentDate == request.AppointmentDate &&
                a.Status != "Cancelled" // We don't care about cancelled slots
            );

            if (isBusy)
            {
                return BadRequest("This time slot is already taken. Please choose another time.");
            }

            // 4. Create and Save
            var appointment = new Appointment
            {
                PatientId = patient.Id,
                DoctorId = request.DoctorId,
                AppointmentDate = request.AppointmentDate,
                Status = "Scheduled"
            };

            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            return Ok("Appointment booked successfully!");
        }

    
        // PUT: api/Appointments/complete/5
        [HttpPut("complete/{id}")]
        [Authorize(Roles = "Doctor")]
        public async Task<IActionResult> CompleteAppointment(int id)
        {
            Console.WriteLine($"--- ATTEMPTING TO COMPLETE APPOINTMENT #{id} ---");

            var appointment = await _context.Appointments.FindAsync(id);

            if (appointment == null)
            {
                Console.WriteLine($"Error: Appointment #{id} not found.");
                return NotFound("Appointment not found.");
            }

            appointment.Status = "Completed";
            await _context.SaveChangesAsync();

            Console.WriteLine($"Success: Appointment #{id} marked as Completed.");
            return Ok(new { message = "Appointment marked as completed." });
        }
        // DELETE: api/Appointments/cancel/5
        [HttpDelete("cancel/{id}")]
        [Authorize(Roles = "Patient")]
        public async Task<IActionResult> CancelAppointment(int id)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userId = int.Parse(userIdString);

            // 1. Find the appointment
            var appointment = await _context.Appointments
                .Include(a => a.Patient)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (appointment == null) return NotFound("Appointment not found.");

            // 2. Security Check: Does this appointment belong to the user trying to cancel it?
            if (appointment.Patient.UserId != userId)
            {
                return Unauthorized("You can only cancel your own appointments.");
            }

            // 3. Logic Check: Can't cancel if already completed
            if (appointment.Status == "Completed")
            {
                return BadRequest("Cannot cancel a completed appointment.");
            }

            // 4. Delete it (Free up the slot!)
            _context.Appointments.Remove(appointment);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Appointment cancelled successfully." });
        }
    }
    
}