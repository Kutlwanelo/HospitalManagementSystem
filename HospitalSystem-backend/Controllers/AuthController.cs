using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using HospitalSystem.Data;
using HospitalSystem.Models;
using HospitalSystem.DTOs;

namespace HospitalSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly HospitalDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(HospitalDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // POST: api/Auth/Register
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto request)
        {
            if (_context.Users.Any(u => u.Email == request.Email))
            {
                return BadRequest("User already exists.");
            }

            // *** TEMPORARY FIX: No Hashing (Plain Text) ***
            // We store the password exactly as you type it.
            string passwordHash = request.Password; 

            var user = new User
            {
                FullName = request.FullName,
                Email = request.Email,
                PasswordHash = passwordHash,
                Role = request.Role
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Create specific role entries
            if (request.Role == "Doctor")
            {
                var doctor = new Doctor { UserId = user.Id, Specialization = "General" };
                _context.Doctors.Add(doctor);
            }
            else if (request.Role == "Patient")
            {
                var patient = new Patient { UserId = user.Id, DateOfBirth = DateTime.MinValue };
                _context.Patients.Add(patient);
            }
            
            await _context.SaveChangesAsync();

            return Ok("User registered successfully.");
        }

        // GET: api/Auth/debug-users
        // (This is a temporary tool to spy on our database)
        [HttpGet("debug-users")]
        public async Task<IActionResult> DebugUsers()
        {
            var users = await _context.Users.ToListAsync();
            // Show us the Email AND the stored Password so we can compare
            return Ok(users.Select(u => new { u.Email, u.PasswordHash, u.Role }));
        }
// GET: api/Auth/debug-doctors
[HttpGet("debug-doctors")]
public async Task<IActionResult> DebugDoctors()
{
    var doctors = await _context.Doctors
        .Include(d => d.User) // Grab the name from the User table
        .Select(d => new 
        { 
            DoctorId = d.Id, 
            Name = d.User.FullName, 
            Specialization = d.Specialization 
        })
        .ToListAsync();
        
    return Ok(doctors);
}
        // POST: api/Auth/Login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto request)
        {
            Console.WriteLine("--- LOGIN ATTEMPT START ---");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);

            if (user == null)
            {
                Console.WriteLine("Error: User email not found in DB.");
                return BadRequest("Invalid email or password.");
            }

            // 1. Print exactly what we have
            Console.WriteLine($"Input Password: '{request.Password}' (Length: {request.Password.Length})");
            Console.WriteLine($"DB Password:    '{user.PasswordHash}' (Length: {user.PasswordHash?.Length})");

            // 2. Do the plain text check
            bool match = (request.Password == user.PasswordHash);
            Console.WriteLine($"Do they match?  {match}");

            if (!match)
            {
                Console.WriteLine("--- LOGIN FAILED ---");
                return BadRequest("Invalid email or password.");
            }

            Console.WriteLine("--- LOGIN SUCCESS ---");
            string token = CreateToken(user);
            return Ok(new { Token = token, Role = user.Role });
        }

        // Helper method to generate the token
        private string CreateToken(User user)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            // changed "Jwt:Key" to "Jwt:TokenKey" to match your appsettings.json
            var keyString = _configuration["Jwt:TokenKey"];
            
            if (string.IsNullOrEmpty(keyString)) 
            {
                 throw new Exception("CRITICAL ERROR: 'Jwt:TokenKey' is missing in appsettings.json");
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512Signature);

            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.Now.AddDays(1),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}