const CarKmPriceData = require('../model/CarKmPrice.js')
const asyncHandler = require('../middleware/asyncHandler.js');

const insertdetail = asyncHandler(async(req,res,next) => {
    try {
        console.log('=== ADDING CAR KM DETAILS ===');
        console.log('Request body:', req.body);
        
        // Validate required fields
        const { vechicleid, vechicle, minkm, rateperkm, amount } = req.body;
        
        if (!vechicleid) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle ID is required'
            });
        }
        
        if (!vechicle) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle name is required'
            });
        }
        
        if (!minkm) {
            return res.status(400).json({
                success: false,
                message: 'Minimum kilometers is required'
            });
        }
        
        if (!rateperkm) {
            return res.status(400).json({
                success: false,
                message: 'Rate per kilometer is required'
            });
        }
        
        if (!amount) {
            return res.status(400).json({
                success: false,
                message: 'Amount is required'
            });
        }
        
        const cardetail_postdata = await CarKmPriceData.create(req.body);
        console.log('✅ Car details added successfully:', cardetail_postdata);
        
        res.status(201).json({
            success: true,
            message: 'Car details added successfully',
            data: cardetail_postdata
        });
        
    } catch (error) {
        console.error('❌ Error adding car details:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle ID already exists. Please use a different ID.'
            });
        }
        
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Failed to add car details',
            error: error.message
        });
    }
})

const findAlldetails = asyncHandler(async(req,res, next) => {
    let Car_datas =await CarKmPriceData.find();
    res.json(Car_datas);
    console.log(Car_datas);
})

const findOnedetail = asyncHandler(async(req,res,next)=>{
    let Car_data=await CarKmPriceData.find({vechicleid : req.params.vechicleid});
    if(Car_data.length !=0){
        res.json(Car_data);
        console.log(Car_data);}
    else throw new Error(`No record found for ${req.params.vechicleid}`)
})

const deletedetail = asyncHandler(async (req,res,next)=>{
    let Car_data=await CarKmPriceData.deleteOne({vechicleid : req.params.vechicleid});
    if(Car_data.n !== 0){
          res.status(201).json({success: "Sucessfully Deleted"})}
    else throw new Error(`No record found for ${req.params.vechicleid}`)
})

const updatedetail = asyncHandler(async(req,res,next) => {
    CarKmPriceData.findOneAndUpdate({vechicleid : req.params.vechicleid}, { $set : {"vechicle" :  req.body.vechicle, "minkm" : req.body.minkm, "rateperkm": req.body.rateperkm, "driverallowance": req.body.driverallowance, "amount": req.body.amount} }, (err, doc)=>{
     res.json({success:"Update Successfull"});
     })
 })


module.exports = {insertdetail,findAlldetails,findOnedetail,deletedetail,updatedetail};