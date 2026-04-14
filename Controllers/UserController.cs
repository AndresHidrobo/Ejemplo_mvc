using Microsoft.AspNetCore.Mvc;

namespace PedritoMVC.Controllers;

public class UserController : Controller
{
    //views, json, xml SOAP
    public IActionResult Index()
    {
        return View();
    }
    public IActionResult Create()
    {
        return View();
    }
    public IActionResult Show()
    {
        return View();
    }
    public IActionResult Edit()
    {
        return View();
    }
    public IActionResult Destroy()
    {
        return View();
    }
    
    
    public IActionResult Store()
    {
        return View();
    }
    public IActionResult Update()
    {
        return View();
    }
}