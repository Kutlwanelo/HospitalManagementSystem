using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HospitalSystem.Data;
using HospitalSystem.Models;
using HospitalSystem.DTOs;

namespace HospitalSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BillingController : ControllerBase
    {
        private readonly HospitalDbContext _context;

        public BillingController(HospitalDbContext context)
        {
            _context = context;
        }

        // POST: api/Billing
        [HttpPost]
        [Authorize(Roles = "Admin")] // Only Admin generates bills
        public async Task<IActionResult> GenerateBill(BillingDto request)
        {
            var appointment = await _context.Appointments.FindAsync(request.AppointmentId);
            if (appointment == null) return NotFound("Appointment not found.");

            var bill = new Billing
            {
                AppointmentId = request.AppointmentId,
                Amount = request.Amount,
                PaymentStatus = "Unpaid"
            };

            _context.Billings.Add(bill);
            await _context.SaveChangesAsync();

            return Ok("Bill generated successfully.");
        }

        // GET: api/Billing/patient
        [HttpGet("patient")]
        [Authorize(Roles = "Patient")]
        public async Task<IActionResult> GetMyBills()
        {
            // Get logged in user ID (User table ID)
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value!);

            // Find the Patient ID linked to this User ID
            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null) return BadRequest("Patient not found.");

            // Find bills where the Appointment's PatientId matches
            var bills = await _context.Billings
                .Include(b => b.Appointment)
                .Where(b => b.Appointment.PatientId == patient.Id)
                .Select(b => new 
                {
                    b.Id,
                    b.Amount,
                    b.PaymentStatus,
                    AppointmentDate = b.Appointment.AppointmentDate
                })
                .ToListAsync();

            return Ok(bills);
        }
    }
}